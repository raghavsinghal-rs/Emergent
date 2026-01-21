from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import razorpay

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'mimosaa-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 168  # 7 days

# Razorpay Configuration
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')

try:
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)) if RAZORPAY_KEY_ID else None
except:
    razorpay_client = None

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer(auto_error=False)

# ==================== MODELS ====================

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    phone: Optional[str] = None
    addresses: List[Dict[str, Any]] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    category: str  # earrings, necklaces, bracelets, rings
    images: List[str]
    stock: int = 100
    materials: List[str] = []
    colors: List[str] = []
    rating: float = 0.0
    reviews_count: int = 0
    featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CartItem(BaseModel):
    product_id: str
    quantity: int = 1

class Cart(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    items: List[CartItem] = []
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_id: str
    user_id: str
    user_name: str
    rating: int  # 1-5
    comment: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    items: List[Dict[str, Any]]
    total: float
    status: str = "pending"  # pending, confirmed, shipped, delivered, cancelled
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    shipping_address: Dict[str, Any]
    tracking_number: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    message: str

# ==================== HELPER FUNCTIONS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    payload = {
        'user_id': user_id,
        'exp': expiration
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload.get('user_id')
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    user_id = decode_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    return user_id

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        email=user_data.email,
        name=user_data.name,
        phone=user_data.phone
    )
    
    doc = user.model_dump()
    doc['password_hash'] = hash_password(user_data.password)
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    
    token = create_token(user.id)
    return {"token": token, "user": user.model_dump()}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    # Find user
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify password
    if not verify_password(credentials.password, user_doc['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Create token
    token = create_token(user_doc['id'])
    
    # Remove sensitive data
    user_doc.pop('password_hash', None)
    
    return {"token": token, "user": user_doc}

@api_router.get("/auth/me")
async def get_me(user_id: str = Depends(get_current_user)):
    user_doc = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    return user_doc

# ==================== PRODUCT ROUTES ====================

@api_router.get("/products")
async def get_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort: Optional[str] = "newest"
):
    query = {}
    
    if category:
        query['category'] = category
    
    if search:
        query['$or'] = [
            {'name': {'$regex': search, '$options': 'i'}},
            {'description': {'$regex': search, '$options': 'i'}}
        ]
    
    if min_price is not None or max_price is not None:
        query['price'] = {}
        if min_price is not None:
            query['price']['$gte'] = min_price
        if max_price is not None:
            query['price']['$lte'] = max_price
    
    # Sorting
    sort_options = {
        'newest': [('created_at', -1)],
        'price_low': [('price', 1)],
        'price_high': [('price', -1)],
        'popular': [('rating', -1)]
    }
    sort_by = sort_options.get(sort, [('created_at', -1)])
    
    products = await db.products.find(query, {"_id": 0}).sort(sort_by).to_list(1000)
    return products

@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@api_router.get("/products/featured/list")
async def get_featured_products():
    products = await db.products.find({"featured": True}, {"_id": 0}).limit(8).to_list(8)
    return products

# ==================== CART ROUTES ====================

@api_router.get("/cart")
async def get_cart(user_id: str = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user_id}, {"_id": 0})
    if not cart:
        return {"user_id": user_id, "items": []}
    
    # Populate product details
    cart_items = []
    for item in cart.get('items', []):
        product = await db.products.find_one({"id": item['product_id']}, {"_id": 0})
        if product:
            cart_items.append({
                "product": product,
                "quantity": item['quantity']
            })
    
    return {"user_id": user_id, "items": cart_items}

@api_router.post("/cart")
async def add_to_cart(item: CartItem, user_id: str = Depends(get_current_user)):
    # Check if product exists
    product = await db.products.find_one({"id": item.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Get or create cart
    cart = await db.carts.find_one({"user_id": user_id})
    
    if not cart:
        cart = Cart(user_id=user_id, items=[item])
        doc = cart.model_dump()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.carts.insert_one(doc)
    else:
        # Update existing cart
        items = cart.get('items', [])
        found = False
        for i, existing_item in enumerate(items):
            if existing_item['product_id'] == item.product_id:
                items[i]['quantity'] += item.quantity
                found = True
                break
        
        if not found:
            items.append(item.model_dump())
        
        await db.carts.update_one(
            {"user_id": user_id},
            {"$set": {"items": items, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
    
    return {"message": "Item added to cart"}

@api_router.put("/cart/{product_id}")
async def update_cart_item(product_id: str, quantity: int, user_id: str = Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user_id})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    items = cart.get('items', [])
    updated = False
    
    for i, item in enumerate(items):
        if item['product_id'] == product_id:
            if quantity <= 0:
                items.pop(i)
            else:
                items[i]['quantity'] = quantity
            updated = True
            break
    
    if not updated:
        raise HTTPException(status_code=404, detail="Item not in cart")
    
    await db.carts.update_one(
        {"user_id": user_id},
        {"$set": {"items": items, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"message": "Cart updated"}

@api_router.delete("/cart/{product_id}")
async def remove_from_cart(product_id: str, user_id: str = Depends(get_current_user)):
    result = await db.carts.update_one(
        {"user_id": user_id},
        {"$pull": {"items": {"product_id": product_id}}, "$set": {"updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    return {"message": "Item removed from cart"}

# ==================== WISHLIST ROUTES ====================

@api_router.get("/wishlist")
async def get_wishlist(user_id: str = Depends(get_current_user)):
    wishlist = await db.wishlists.find_one({"user_id": user_id}, {"_id": 0})
    if not wishlist:
        return {"user_id": user_id, "products": []}
    
    # Populate product details
    products = []
    for product_id in wishlist.get('product_ids', []):
        product = await db.products.find_one({"id": product_id}, {"_id": 0})
        if product:
            products.append(product)
    
    return {"user_id": user_id, "products": products}

@api_router.post("/wishlist/{product_id}")
async def add_to_wishlist(product_id: str, user_id: str = Depends(get_current_user)):
    # Check if product exists
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Add to wishlist
    await db.wishlists.update_one(
        {"user_id": user_id},
        {"$addToSet": {"product_ids": product_id}},
        upsert=True
    )
    
    return {"message": "Added to wishlist"}

@api_router.delete("/wishlist/{product_id}")
async def remove_from_wishlist(product_id: str, user_id: str = Depends(get_current_user)):
    await db.wishlists.update_one(
        {"user_id": user_id},
        {"$pull": {"product_ids": product_id}}
    )
    return {"message": "Removed from wishlist"}

# ==================== ORDER ROUTES ====================

@api_router.post("/orders")
async def create_order(order_data: Dict[str, Any], user_id: str = Depends(get_current_user)):
    # Create order
    order = Order(
        user_id=user_id,
        items=order_data['items'],
        total=order_data['total'],
        shipping_address=order_data['shipping_address']
    )
    
    doc = order.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.orders.insert_one(doc)
    
    # Clear cart
    await db.carts.update_one(
        {"user_id": user_id},
        {"$set": {"items": []}}
    )
    
    return order.model_dump()

@api_router.get("/orders")
async def get_orders(user_id: str = Depends(get_current_user)):
    orders = await db.orders.find({"user_id": user_id}, {"_id": 0}).sort([('created_at', -1)]).to_list(1000)
    return orders

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str, user_id: str = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id, "user_id": user_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

# ==================== PAYMENT ROUTES ====================

@api_router.post("/payment/create-order")
async def create_payment_order(amount: int, user_id: str = Depends(get_current_user)):
    if not razorpay_client:
        raise HTTPException(status_code=503, detail="Payment service not configured")
    
    try:
        razor_order = razorpay_client.order.create({
            "amount": amount * 100,  # Convert to paise
            "currency": "INR",
            "payment_capture": 1
        })
        return razor_order
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/payment/verify")
async def verify_payment(payment_data: Dict[str, Any], user_id: str = Depends(get_current_user)):
    if not razorpay_client:
        raise HTTPException(status_code=503, detail="Payment service not configured")
    
    try:
        # Verify payment signature
        razorpay_client.utility.verify_payment_signature(payment_data)
        
        # Update order with payment details
        await db.orders.update_one(
            {"id": payment_data['order_id']},
            {
                "$set": {
                    "razorpay_order_id": payment_data.get('razorpay_order_id'),
                    "razorpay_payment_id": payment_data.get('razorpay_payment_id'),
                    "status": "confirmed",
                    "updated_at": datetime.now(timezone.utc).isoformat()
                }
            }
        )
        
        return {"message": "Payment verified successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail="Payment verification failed")

# ==================== REVIEW ROUTES ====================

@api_router.get("/reviews/{product_id}")
async def get_reviews(product_id: str):
    reviews = await db.reviews.find({"product_id": product_id}, {"_id": 0}).sort([('created_at', -1)]).to_list(1000)
    return reviews

@api_router.post("/reviews")
async def create_review(review_data: Dict[str, Any], user_id: str = Depends(get_current_user)):
    # Get user info
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    review = Review(
        product_id=review_data['product_id'],
        user_id=user_id,
        user_name=user['name'],
        rating=review_data['rating'],
        comment=review_data['comment']
    )
    
    doc = review.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.reviews.insert_one(doc)
    
    # Update product rating
    reviews = await db.reviews.find({"product_id": review_data['product_id']}, {"_id": 0}).to_list(1000)
    avg_rating = sum(r['rating'] for r in reviews) / len(reviews) if reviews else 0
    
    await db.products.update_one(
        {"id": review_data['product_id']},
        {"$set": {"rating": round(avg_rating, 1), "reviews_count": len(reviews)}}
    )
    
    return review.model_dump()

# ==================== CONTACT ROUTE ====================

@api_router.post("/contact")
async def submit_contact(message: ContactMessage):
    doc = message.model_dump()
    doc['id'] = str(uuid.uuid4())
    doc['created_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.contacts.insert_one(doc)
    return {"message": "Thank you for contacting us! We'll get back to you soon."}

# ==================== SEED DATA (Development) ====================

@api_router.post("/seed")
async def seed_data():
    # Check if products already exist
    existing = await db.products.count_documents({})
    if existing > 0:
        return {"message": "Data already seeded"}
    
    # Sample products
    products = [
        {
            "id": str(uuid.uuid4()),
            "name": "Golden Pearl Studs",
            "description": "Elegant pearl stud earrings with golden finish. Perfect for daily wear or special occasions.",
            "price": 499,
            "category": "earrings",
            "images": ["https://images.pexels.com/photos/33989229/pexels-photo-33989229.jpeg"],
            "stock": 50,
            "materials": ["Brass", "Pearl"],
            "colors": ["Gold", "White"],
            "rating": 4.5,
            "reviews_count": 12,
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Royal Purple Necklace",
            "description": "Stunning statement necklace with purple stones and golden chain. Makes any outfit special.",
            "price": 1299,
            "category": "necklaces",
            "images": ["https://images.pexels.com/photos/22944863/pexels-photo-22944863.jpeg"],
            "stock": 30,
            "materials": ["Brass", "Crystal"],
            "colors": ["Purple", "Gold"],
            "rating": 4.8,
            "reviews_count": 25,
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Charm Bracelet Set",
            "description": "Delicate charm bracelet with intricate details. Stackable design for versatile styling.",
            "price": 799,
            "category": "bracelets",
            "images": ["https://images.pexels.com/photos/12194299/pexels-photo-12194299.jpeg"],
            "stock": 45,
            "materials": ["Brass", "Beads"],
            "colors": ["Gold", "Multi"],
            "rating": 4.3,
            "reviews_count": 8,
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Diamond-Cut Ring",
            "description": "Beautiful ring with diamond-cut design. Adjustable size for perfect fit.",
            "price": 599,
            "category": "rings",
            "images": ["https://images.pexels.com/photos/94843/pexels-photo-94843.jpeg"],
            "stock": 60,
            "materials": ["Brass"],
            "colors": ["Gold"],
            "rating": 4.6,
            "reviews_count": 15,
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Hoop Elegance Earrings",
            "description": "Classic hoop earrings with modern twist. Lightweight and comfortable for all-day wear.",
            "price": 699,
            "category": "earrings",
            "images": ["https://images.pexels.com/photos/33989229/pexels-photo-33989229.jpeg"],
            "stock": 40,
            "materials": ["Brass"],
            "colors": ["Gold"],
            "rating": 4.7,
            "reviews_count": 18,
            "featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Layered Chain Necklace",
            "description": "Trendy layered necklace with multiple chains. Perfect for modern, chic look.",
            "price": 999,
            "category": "necklaces",
            "images": ["https://images.pexels.com/photos/22944863/pexels-photo-22944863.jpeg"],
            "stock": 35,
            "materials": ["Brass"],
            "colors": ["Gold"],
            "rating": 4.4,
            "reviews_count": 10,
            "featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Beaded Friendship Bracelet",
            "description": "Colorful beaded bracelet perfect for casual and festive occasions.",
            "price": 399,
            "category": "bracelets",
            "images": ["https://images.pexels.com/photos/12194299/pexels-photo-12194299.jpeg"],
            "stock": 70,
            "materials": ["Beads", "Thread"],
            "colors": ["Multi"],
            "rating": 4.2,
            "reviews_count": 22,
            "featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Stone Set Rings",
            "description": "Set of 3 stackable rings with colorful stones. Mix and match for unique style.",
            "price": 899,
            "category": "rings",
            "images": ["https://images.pexels.com/photos/94843/pexels-photo-94843.jpeg"],
            "stock": 55,
            "materials": ["Brass", "Stone"],
            "colors": ["Gold", "Multi"],
            "rating": 4.5,
            "reviews_count": 14,
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.products.insert_many(products)
    return {"message": f"Seeded {len(products)} products successfully"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()