from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timezone
import sqlite3
import uuid
import os

app = Flask(__name__)
CORS(app)

# Database setup
DATABASE = 'parking.db'

def init_db():
    """Initialize the database with required tables"""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS vehicles (
            id TEXT PRIMARY KEY,
            license_plate TEXT NOT NULL,
            vehicle_type TEXT NOT NULL,
            owner_name TEXT NOT NULL,
            phone_number TEXT,
            parking_spot TEXT NOT NULL,
            arrival_time TEXT NOT NULL,
            departure_time TEXT,
            status TEXT NOT NULL DEFAULT 'parked'
        )
    ''')
    
    conn.commit()
    conn.close()

def get_db_connection():
    """Get database connection"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def calculate_fee(arrival_time, departure_time=None):
    """Calculate parking fee based on duration"""
    if departure_time is None:
        departure_time = datetime.now(timezone.utc).isoformat()
    
    arrival = datetime.fromisoformat(arrival_time.replace('Z', '+00:00'))
    departure = datetime.fromisoformat(departure_time.replace('Z', '+00:00'))
    
    duration_hours = (departure - arrival).total_seconds() / 3600
    return max(1, int(duration_hours)) * 5  # $5 per hour, minimum 1 hour

@app.route('/api/vehicles', methods=['GET'])
def get_vehicles():
    """Get all vehicles"""
    try:
        conn = get_db_connection()
        vehicles = conn.execute('SELECT * FROM vehicles ORDER BY arrival_time DESC').fetchall()
        conn.close()
        
        result = []
        for vehicle in vehicles:
            result.append({
                'id': vehicle['id'],
                'licensePlate': vehicle['license_plate'],
                'vehicleType': vehicle['vehicle_type'],
                'ownerName': vehicle['owner_name'],
                'phoneNumber': vehicle['phone_number'],
                'parkingSpot': vehicle['parking_spot'],
                'arrivalTime': vehicle['arrival_time'],
                'departureTime': vehicle['departure_time'],
                'status': vehicle['status']
            })
        
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/vehicles/active', methods=['GET'])
def get_active_vehicles():
    """Get only active (parked) vehicles"""
    try:
        conn = get_db_connection()
        vehicles = conn.execute(
            'SELECT * FROM vehicles WHERE status = ? ORDER BY arrival_time DESC',
            ('parked',)
        ).fetchall()
        conn.close()
        
        result = []
        for vehicle in vehicles:
            result.append({
                'id': vehicle['id'],
                'licensePlate': vehicle['license_plate'],
                'vehicleType': vehicle['vehicle_type'],
                'ownerName': vehicle['owner_name'],
                'phoneNumber': vehicle['phone_number'],
                'parkingSpot': vehicle['parking_spot'],
                'arrivalTime': vehicle['arrival_time'],
                'departureTime': vehicle['departure_time'],
                'status': vehicle['status']
            })
        
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/vehicles/history', methods=['GET'])
def get_vehicle_history():
    """Get parking history (departed vehicles)"""
    try:
        conn = get_db_connection()
        vehicles = conn.execute(
            'SELECT * FROM vehicles WHERE status = ? ORDER BY departure_time DESC',
            ('departed',)
        ).fetchall()
        conn.close()
        
        result = []
        for vehicle in vehicles:
            result.append({
                'id': vehicle['id'],
                'licensePlate': vehicle['license_plate'],
                'vehicleType': vehicle['vehicle_type'],
                'ownerName': vehicle['owner_name'],
                'phoneNumber': vehicle['phone_number'],
                'parkingSpot': vehicle['parking_spot'],
                'arrivalTime': vehicle['arrival_time'],
                'departureTime': vehicle['departure_time'],
                'status': vehicle['status']
            })
        
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/vehicles', methods=['POST'])
def add_vehicle():
    """Add a new vehicle"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['licensePlate', 'vehicleType', 'ownerName', 'parkingSpot']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Check if parking spot is already occupied
        conn = get_db_connection()
        existing = conn.execute(
            'SELECT id FROM vehicles WHERE parking_spot = ? AND status = ?',
            (data['parkingSpot'], 'parked')
        ).fetchone()
        
        if existing:
            conn.close()
            return jsonify({'error': 'Parking spot is already occupied'}), 400
        
        # Create new vehicle record
        vehicle_id = str(uuid.uuid4())
        arrival_time = datetime.now(timezone.utc).isoformat()
        
        conn.execute('''
            INSERT INTO vehicles 
            (id, license_plate, vehicle_type, owner_name, phone_number, parking_spot, arrival_time, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            vehicle_id,
            data['licensePlate'],
            data['vehicleType'],
            data['ownerName'],
            data.get('phoneNumber', ''),
            data['parkingSpot'],
            arrival_time,
            'parked'
        ))
        
        conn.commit()
        conn.close()
        
        # Return the created vehicle
        return jsonify({
            'id': vehicle_id,
            'licensePlate': data['licensePlate'],
            'vehicleType': data['vehicleType'],
            'ownerName': data['ownerName'],
            'phoneNumber': data.get('phoneNumber', ''),
            'parkingSpot': data['parkingSpot'],
            'arrivalTime': arrival_time,
            'departureTime': None,
            'status': 'parked'
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/vehicles/<vehicle_id>/exit', methods=['PUT'])
def exit_vehicle(vehicle_id):
    """Mark vehicle as departed"""
    try:
        conn = get_db_connection()
        
        # Check if vehicle exists and is parked
        vehicle = conn.execute(
            'SELECT * FROM vehicles WHERE id = ? AND status = ?',
            (vehicle_id, 'parked')
        ).fetchone()
        
        if not vehicle:
            conn.close()
            return jsonify({'error': 'Vehicle not found or already departed'}), 404
        
        # Update vehicle status
        departure_time = datetime.now(timezone.utc).isoformat()
        conn.execute('''
            UPDATE vehicles 
            SET departure_time = ?, status = ?
            WHERE id = ?
        ''', (departure_time, 'departed', vehicle_id))
        
        conn.commit()
        conn.close()
        
        # Return updated vehicle
        return jsonify({
            'id': vehicle['id'],
            'licensePlate': vehicle['license_plate'],
            'vehicleType': vehicle['vehicle_type'],
            'ownerName': vehicle['owner_name'],
            'phoneNumber': vehicle['phone_number'],
            'parkingSpot': vehicle['parking_spot'],
            'arrivalTime': vehicle['arrival_time'],
            'departureTime': departure_time,
            'status': 'departed'
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/vehicles/stats', methods=['GET'])
def get_parking_stats():
    """Get parking statistics"""
    try:
        conn = get_db_connection()
        
        # Get occupied spots count
        occupied_count = conn.execute(
            'SELECT COUNT(*) as count FROM vehicles WHERE status = ?',
            ('parked',)
        ).fetchone()['count']
        
        # Calculate today's revenue
        today = datetime.now(timezone.utc).date().isoformat()
        departed_today = conn.execute('''
            SELECT arrival_time, departure_time FROM vehicles 
            WHERE status = ? AND DATE(departure_time) = ?
        ''', ('departed', today)).fetchall()
        
        total_revenue = 0
        for vehicle in departed_today:
            total_revenue += calculate_fee(vehicle['arrival_time'], vehicle['departure_time'])
        
        conn.close()
        
        total_spots = 50
        available_spots = total_spots - occupied_count
        
        return jsonify({
            'totalSpots': total_spots,
            'occupiedSpots': occupied_count,
            'availableSpots': available_spots,
            'totalRevenue': total_revenue
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/vehicles/occupied-spots', methods=['GET'])
def get_occupied_spots():
    """Get list of occupied parking spots"""
    try:
        conn = get_db_connection()
        spots = conn.execute(
            'SELECT parking_spot FROM vehicles WHERE status = ?',
            ('parked',)
        ).fetchall()
        conn.close()
        
        return jsonify([spot['parking_spot'] for spot in spots])
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now(timezone.utc).isoformat()})

if __name__ == '__main__':
    # Initialize database
    init_db()
    
    # Run the application
    app.run(debug=True, host='0.0.0.0', port=5000)