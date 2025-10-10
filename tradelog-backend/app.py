"""
TradeLog Backend - Main Application
Simple Flask backend for automated trading journal
"""

from flask import Flask, request, jsonify, redirect
from flask_cors import CORS
from flask_pymongo import PyMongo
from datetime import datetime, timedelta, UTC
import jwt
import bcrypt
import os
from functools import wraps
from kiteconnect import KiteConnect
import schedule
import threading
import time
from bson.objectid import ObjectId
from pymongo.errors import ConnectionFailure

# Initialize Flask app
app = Flask(__name__)
CORS(app, origins=[
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:5174",
    "https://trade-log-mu.vercel.app",  # Removed trailing slash
])

# Configuration
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'your-secret-key-change-this')
app.config['MONGO_URI'] = os.getenv('MONGO_URI', 'mongodb://localhost:27017/tradelog')
app.config['KITE_API_KEY'] = os.getenv('KITE_API_KEY', 'your_kite_api_key')
app.config['KITE_API_SECRET'] = os.getenv('KITE_API_SECRET', 'your_kite_api_secret')
app.config['FRONTEND_URL'] = os.getenv('FRONTEND_URL', 'http://localhost:3000')

# Initialize MongoDB
try:
    mongo = PyMongo(app)
except ConnectionFailure as e:
    print(f"Error connecting to MongoDB: {e}")
    mongo = None

# Database collections
users = mongo.db.users if mongo else None
kite_connections = mongo.db.kite_connections if mongo else None
journal_entries = mongo.db.journal_entries if mongo else None
trades = mongo.db.trades if mongo else None

# -------------------------------
# Authentication Decorator
# -------------------------------
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'success': False, 'error': 'Token is missing'}), 401
        
        try:
            token = token.replace('Bearer ', '')
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            
            # Debug: Print what we got from token
            print(f"Token data: {data}")
            print(f"User ID from token: {data['user_id']}")
            print(f"User ID type: {type(data['user_id'])}")
            
            # Convert user_id string to ObjectId for database lookup
            try:
                user_id_obj = ObjectId(data['user_id'])
                print(f"Converted to ObjectId: {user_id_obj}")
            except Exception as e:
                print(f"Error converting to ObjectId: {e}")
                return jsonify({'success': False, 'error': 'Invalid user ID format'}), 401
            
            current_user = users.find_one({'_id': user_id_obj})
            print(f"User found: {current_user is not None}")
            
            if not current_user:
                return jsonify({'success': False, 'error': 'User not found'}), 401
                
        except jwt.ExpiredSignatureError:
            return jsonify({'success': False, 'error': 'Token expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'success': False, 'error': 'Invalid token'}), 401
        except Exception as e:
            print(f"Unexpected error: {e}")
            import traceback
            traceback.print_exc()
            return jsonify({'success': False, 'error': str(e)}), 401
        
        return f(current_user, *args, **kwargs)
    
    return decorated

# -------------------------------
# AUTH ROUTES
# -------------------------------
@app.route('/auth/register', methods=['POST'])
def register():
    """Register a new user"""
    try:
        data = request.get_json()
        name = data.get('name')
        email = data.get('email')
        password = data.get('password')
        
        # Validation
        if not name or not email or not password:
            return jsonify({'success': False, 'error': 'All fields required'}), 400
        
        # Check if user exists
        if users.find_one({'email': email}):
            return jsonify({'success': False, 'error': 'User already exists'}), 409
        
        # Hash password
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
        # Create user
        user_id = users.insert_one({
            'name': name,
            'email': email,
            'password': hashed_password,
            'createdAt': datetime.now(UTC)
        }).inserted_id
        
        # Generate token
        token = jwt.encode({
            'user_id': str(user_id),
            'email': email,
            'exp': datetime.now(UTC) + timedelta(days=7)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        return jsonify({
            'success': True,
            'data': {
                'token': token,
                'user': {
                    'id': str(user_id),
                    'name': name,
                    'email': email
                }
            },
            'message': 'User registered successfully'
        }), 201
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/auth/login', methods=['POST'])
def login():
    """Login user"""
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'success': False, 'error': 'Email and password required'}), 400
        
        # Find user
        user = users.find_one({'email': email})
        if not user:
            return jsonify({'success': False, 'error': 'Invalid credentials'}), 401
        
        # Verify password
        if not bcrypt.checkpw(password.encode('utf-8'), user['password']):
            return jsonify({'success': False, 'error': 'Invalid credentials'}), 401
        
        # Generate token
        token = jwt.encode({
            'user_id': str(user['_id']),
            'email': user['email'],
            'exp': datetime.now(UTC) + timedelta(days=7)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        return jsonify({
            'success': True,
            'data': {
                'token': token,
                'user': {
                    'id': str(user['_id']),
                    'name': user['name'],
                    'email': user['email']
                }
            },
            'message': 'Login successful'
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/auth/me', methods=['GET'])
@token_required
def get_profile(current_user):
    """Get user profile"""
    return jsonify({
        'success': True,
        'data': {
            'id': str(current_user['_id']),
            'name': current_user['name'],
            'email': current_user['email'],
            'createdAt': current_user['createdAt']
        }
    }), 200

# -------------------------------
# KITE CONNECTION ROUTES
# -------------------------------
@app.route('/kite/link', methods=['POST'])
@token_required
def link_kite_account(current_user):
    """Initiate Kite account linking"""
    try:
        kite = KiteConnect(api_key=app.config['KITE_API_KEY'])
        login_url = kite.login_url()
        
        return jsonify({
            'success': True,
            'data': {'loginUrl': login_url},
            'message': 'Redirect to Kite login'
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# Add this POST endpoint to handle the callback from frontend
@app.route('/kite/callback', methods=['POST'])
@token_required
def kite_callback_post(current_user):
    """Handle Kite callback from frontend - receives request_token in body"""
    try:
        data = request.get_json()
        request_token = data.get('request_token')
        
        if not request_token:
            return jsonify({'success': False, 'error': 'Request token missing'}), 400
        
        print("=" * 60)
        print(f"Processing Kite callback for user: {current_user['email']}")
        print(f"Request Token: {request_token}")
        print("=" * 60)
        
        # Generate access token
        kite = KiteConnect(api_key=app.config['KITE_API_KEY'])
        session_data = kite.generate_session(
            request_token,
            api_secret=app.config['KITE_API_SECRET']
        )
        
        print(f"✅ Kite session generated successfully")
        
        # Save connection
        kite_connections.update_one(
            {'userId': str(current_user['_id'])},
            {
                '$set': {
                    'userId': str(current_user['_id']),
                    'accessToken': session_data['access_token'],
                    'apiKey': app.config['KITE_API_KEY'],
                    'isActive': True,
                    'updatedAt': datetime.now(UTC)
                }
            },
            upsert=True
        )
        
        print(f"✅ Kite connection saved to database")
        
        return jsonify({
            'success': True,
            'message': 'Kite account linked successfully'
        }), 200
        
    except Exception as e:
        print(f"❌ Error in kite callback: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500


# Update the GET callback to redirect correctly
@app.route('/kite/callback', methods=['GET'])
def kite_callback_get():
    """Handle Kite callback - receives request_token as query parameter"""
    try:
        request_token = request.args.get('request_token')
        status = request.args.get('status')
        
        print("=" * 60)
        print("KITE CALLBACK RECEIVED")
        print(f"Status: {status}")
        print(f"Request Token: {request_token}")
        print("=" * 60)
        
        if status != 'success' or not request_token:
            print("❌ Kite auth failed or missing token")
            redirect_url = f"{app.config['FRONTEND_URL']}/link-account?error=auth_failed"
            return redirect(redirect_url)
        
        # Redirect to frontend callback page (note: /kite/callback not /kite-callback)
        redirect_url = f"{app.config['FRONTEND_URL']}/kite/callback?request_token={request_token}&status=success"
        print(f"✅ Redirecting to: {redirect_url}")
        return redirect(redirect_url)
        
    except Exception as e:
        print(f"❌ Error in kite callback: {e}")
        import traceback
        traceback.print_exc()
        redirect_url = f"{app.config['FRONTEND_URL']}/link-account?error={str(e)}"
        return redirect(redirect_url)

@app.route('/kite/connect', methods=['POST'])
@token_required
def kite_connect(current_user):
    """Complete Kite connection with request_token from frontend"""
    try:
        data = request.get_json()
        request_token = data.get('request_token')
        
        if not request_token:
            return jsonify({'success': False, 'error': 'Request token missing'}), 400
        
        print(f"Connecting Kite for user: {current_user['email']}")
        
        # Generate access token
        kite = KiteConnect(api_key=app.config['KITE_API_KEY'])
        session_data = kite.generate_session(
            request_token,
            api_secret=app.config['KITE_API_SECRET']
        )
        
        print(f"Kite session generated successfully")
        
        # Save connection
        kite_connections.update_one(
            {'userId': str(current_user['_id'])},
            {
                '$set': {
                    'userId': str(current_user['_id']),
                    'accessToken': session_data['access_token'],
                    'apiKey': app.config['KITE_API_KEY'],
                    'isActive': True,
                    'updatedAt': datetime.now(UTC)
                }
            },
            upsert=True
        )
        
        print(f"Kite connection saved to database")
        
        return jsonify({
            'success': True,
            'message': 'Kite account linked successfully'
        }), 200
        
    except Exception as e:
        print(f"Error connecting Kite: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/kite/status', methods=['GET'])
@token_required
def kite_status(current_user):
    """Check if Kite account is linked"""
    connection = kite_connections.find_one({'userId': str(current_user['_id'])})
    
    return jsonify({
        'success': True,
        'data': {
            'isLinked': connection is not None and connection.get('isActive', False)
        }
    }), 200

# -------------------------------
# JOURNAL ROUTES
# -------------------------------
@app.route('/journal', methods=['GET'])
@token_required
def get_journal_entries(current_user):
    """Get all journal entries for user"""
    try:
        entries = list(journal_entries.find(
            {'userId': str(current_user['_id'])}
        ).sort('date', -1))
        
        # Convert ObjectId to string
        for entry in entries:
            entry['_id'] = str(entry['_id'])
            entry['id'] = entry['_id']
        
        return jsonify({
            'success': True,
            'data': entries
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/journal/<entry_id>', methods=['GET'])
@token_required
def get_journal_entry(current_user, entry_id):
    """Get single journal entry with trades"""
    try:
        # Convert entry_id string to ObjectId for database lookup
        entry_id_obj = ObjectId(entry_id)
        
        entry = journal_entries.find_one({
            '_id': entry_id_obj,
            'userId': str(current_user['_id'])
        })
        
        if not entry:
            return jsonify({'success': False, 'error': 'Entry not found'}), 404
        
        # Get trades for this entry
        entry_trades = list(trades.find({'journalEntryId': entry_id}))
        
        # Convert ObjectIds
        entry['_id'] = str(entry['_id'])
        entry['id'] = entry['_id']
        entry['trades'] = [
            {**t, '_id': str(t['_id']), 'id': str(t['_id'])} 
            for t in entry_trades
        ]
        
        return jsonify({
            'success': True,
            'data': entry
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/journal/<entry_id>/notes', methods=['PUT'])
@token_required
def update_notes(current_user, entry_id):
    """Update notes for a journal entry"""
    try:
        data = request.get_json()
        notes = data.get('notes', '')
        
        # Convert entry_id string to ObjectId for database lookup
        entry_id_obj = ObjectId(entry_id)
        
        result = journal_entries.update_one(
            {'_id': entry_id_obj, 'userId': str(current_user['_id'])},
            {'$set': {'notes': notes, 'updatedAt': datetime.now(UTC)}}
        )
        
        if result.matched_count == 0:
            return jsonify({'success': False, 'error': 'Entry not found'}), 404
        
        return jsonify({
            'success': True,
            'message': 'Notes updated successfully'
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# -------------------------------
# SYNC TRADES FUNCTION
# -------------------------------
def sync_user_trades(user_id):
    """Sync trades from Kite for a user"""
    try:
        # Find connection by userId string
        connection = kite_connections.find_one({'userId': user_id})
        if not connection or not connection.get('isActive'):
            return
        
        kite = KiteConnect(api_key=connection['apiKey'])
        kite.set_access_token(connection['accessToken'])
        
        # Get today's trades
        today = datetime.now(UTC).date()
        orders = kite.orders()
        
        # Filter completed orders for today
        today_orders = [
            o for o in orders 
            if o['status'] == 'COMPLETE' and 
            datetime.strptime(o['order_timestamp'], '%Y-%m-%d %H:%M:%S').date() == today
        ]
        
        if not today_orders:
            return
        
        # Group by symbol to calculate P&L
        symbol_trades = {}
        for order in today_orders:
            symbol = order['tradingsymbol']
            if symbol not in symbol_trades:
                symbol_trades[symbol] = {'buys': [], 'sells': []}
            
            if order['transaction_type'] == 'BUY':
                symbol_trades[symbol]['buys'].append(order)
            else:
                symbol_trades[symbol]['sells'].append(order)
        
        # Calculate P&L and save trades
        journal_entry_id = None
        total_pnl = 0
        total_trades = 0
        winning_trades = 0
        losing_trades = 0
        
        for symbol, orders_data in symbol_trades.items():
            for buy, sell in zip(orders_data['buys'], orders_data['sells']):
                quantity = min(buy['filled_quantity'], sell['filled_quantity'])
                buy_price = buy['average_price']
                sell_price = sell['average_price']
                
                pnl = (sell_price - buy_price) * quantity
                charges = quantity * 0.05  # Simplified charges
                net_pnl = pnl - charges
                
                total_pnl += net_pnl
                total_trades += 1
                if net_pnl > 0:
                    winning_trades += 1
                else:
                    losing_trades += 1
                
                # Create journal entry if not exists
                if not journal_entry_id:
                    entry = journal_entries.find_one({
                        'userId': user_id,
                        'date': datetime.combine(today, datetime.min.time(), UTC)
                    })
                    
                    if not entry:
                        journal_entry_id = journal_entries.insert_one({
                            'userId': user_id,
                            'date': datetime.combine(today, datetime.min.time(), UTC),
                            'totalPnl': 0,
                            'totalTrades': 0,
                            'winningTrades': 0,
                            'losingTrades': 0,
                            'notes': '',
                            'createdAt': datetime.now(UTC)
                        }).inserted_id
                    else:
                        journal_entry_id = entry['_id']
                
                # Save trade
                trades.insert_one({
                    'userId': user_id,
                    'journalEntryId': str(journal_entry_id),
                    'symbol': symbol,
                    'tradedOn': datetime.combine(today, datetime.min.time(), UTC),
                    'quantity': quantity,
                    'buyPrice': buy_price,
                    'sellPrice': sell_price,
                    'pnl': pnl,
                    'charges': charges,
                    'netPnl': net_pnl,
                    'tradeType': buy['product'],
                    'exchange': buy['exchange'],
                    'createdAt': datetime.now(UTC)
                })
        
        # Update journal entry totals
        if journal_entry_id:
            journal_entries.update_one(
                {'_id': journal_entry_id},
                {
                    '$set': {
                        'totalPnl': total_pnl,
                        'totalTrades': total_trades,
                        'winningTrades': winning_trades,
                        'losingTrades': losing_trades,
                        'updatedAt': datetime.now(UTC)
                    }
                }
            )
        
        # Update last synced time
        kite_connections.update_one(
            {'userId': user_id},
            {'$set': {'lastSyncedAt': datetime.now(UTC)}}
        )
        
        print(f"✓ Synced trades for user {user_id}")
        
    except Exception as e:
        print(f"✗ Error syncing trades for user {user_id}: {str(e)}")

def sync_all_users():
    """Sync trades for all users with active Kite connections"""
    print("Starting trade sync for all users...")
    active_connections = kite_connections.find({'isActive': True})
    
    for connection in active_connections:
        sync_user_trades(connection['userId'])
    
    print("Trade sync completed!")

# -------------------------------
# HEALTH CHECK
# -------------------------------
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'service': 'tradelog-backend'}), 200

# -------------------------------
# SCHEDULER FUNCTION
# -------------------------------
def run_scheduler():
    """Run the daily sync scheduler in a background thread."""
    # Schedule sync_all_users to run every day at 6:00 PM UTC
    schedule.every().day.at("18:00").do(sync_all_users)
    while True:
        schedule.run_pending()
        time.sleep(60)

# -------------------------------
# START SERVER
# -------------------------------
if __name__ == '__main__':
    # Start scheduler in background
    scheduler_thread = threading.Thread(target=run_scheduler, daemon=True)
    scheduler_thread.start()
    
    print("=" * 50)
    print("TradeLog Backend Server Starting...")
    print("=" * 50)
    print("✓ MongoDB Connected")
    print("✓ Kite Connect Initialized")
    print("✓ Daily Sync Scheduler Running")
    print("=" * 50)
    
    app.run(debug=True, host='0.0.0.0', port=5000)