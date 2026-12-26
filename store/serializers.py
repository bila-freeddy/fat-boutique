import logging
logger = logging.getLogger(__name__)
import re

import cloudinary
from django.contrib.auth import get_user
from rest_framework import serializers
from store.identity import upsert_customer
from store.models import Category, Product, Order, Customer, OrderItem


def _resolve_image_url(image_field):
    # Legacy rows store a full upload fragment; Cloudinary would double-prefix it.
    if not image_field:
        return None
    name = getattr(image_field, "name", "") or ""
    if name.startswith(("http://", "https://")):
        return name
    if name.startswith("image/upload/"):
        cloud = getattr(cloudinary.config(), "cloud_name", None)
        if cloud:
            return f"https://res.cloudinary.com/{cloud}/{name}"
    try:
        return image_field.url
    except Exception:
        logger.exception("Échec résolution URL image pour %r", name)
        return None


class ProductSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    def get_image(self, obj):
        return _resolve_image_url(obj.image)

    class Meta:
        model = Product
        fields = ('id', 'category', 'name', 'name_hi', 'brand', 'price', 'unit',
                  'description', 'image', 'available')


class CategorySerializer(serializers.ModelSerializer):
    products = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()

    def get_products(self, obj):
        qs = (Product.objects.filter(is_speciality=True)
              if obj.shows_speciality else obj.products.all())
        return ProductSerializer(qs, many=True).data

    def get_image(self, obj):
        return _resolve_image_url(obj.image)

    class Meta:
        model = Category
        fields = ('id', 'name', 'name_hi', 'image', 'products')

class CustomerSerializer(serializers.ModelSerializer):
    # Model stays nullable for historical rows; new orders must carry all three.
    name = serializers.CharField(max_length=100, allow_blank=False, trim_whitespace=True)
    address = serializers.CharField(max_length=500, allow_blank=False, trim_whitespace=True)
    phone = serializers.CharField(max_length=20, allow_blank=False, trim_whitespace=True)

    class Meta:
        model = Customer
        fields = ('id', 'name', 'address', 'phone', 'email', 'date_created')
    
    def validate_phone(self, value):
        digits = re.sub(r'\D', '', value)
        if not (8 <= len(digits) <= 15):
            raise serializers.ValidationError(
                "Veuillez saisir un numéro de téléphone valide (8 à 15 chiffres)."
            )
        return value


class OrderItemSerializer(serializers.Serializer):
    productId = serializers.IntegerField()
    quantity = serializers.RegexField(r"(?i)^[0-9]{1,4}(\.[0-9]{1,2})? ?(kg|ltr|gm|ml|pc)?$")


class OrderSerializer(serializers.ModelSerializer):

    products = serializers.ListField(child=OrderItemSerializer(), allow_empty=False, max_length=30)
    customer = CustomerSerializer()

    class Meta:
        model = Order
        fields = ('customer', 'products')

    def create(self, validated_data):
        customer_details = validated_data.pop('customer')
        products = validated_data.pop('products')  # [{productId, quantity}, ...]

        # Validate before creating anything, so a stale id leaves no orphan rows.
        ids = [p['productId'] for p in products]
        found = {p.id: p for p in Product.objects.filter(id__in=ids, available=True)}
        missing = [str(i) for i in ids if i not in found]
        if missing:
            raise serializers.ValidationError(
                {'products': f"Unknown product id(s): {', '.join(missing)}"}
            )

        # DRF overwrites request.user with AnonymousUser (no auth classes), so read the session.
        request = self.context.get('request')
        django_request = getattr(request, '_request', request)
        user = get_user(django_request) if getattr(django_request, 'session', None) else None

        customer = upsert_customer(customer_details, user=user)
        order = Order.objects.create(customer=customer)
        snapshot = []
        for product_data in products:
            product = found[product_data['productId']]
            qty = product_data['quantity']
            # Snapshot the name at order time so later renames don't rewrite history.
            parts = [product.name, product.brand, (product.description or '').strip()]
            name = ' '.join(x for x in parts if x)
            snapshot.append({"product": name, "quantity": qty})
            OrderItem.objects.create(order=order, product=product, quantity=qty)
        order.products = snapshot
        order.save(update_fields=['products'])
        return order