from app import db
from datetime import datetime

class Message(db.Model):
    __tablename__ = 'messages'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    sender_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    message = db.Column(db.Text, nullable=False)
    sent_date = db.Column(db.DateTime, default=datetime.utcnow)
    
    @staticmethod
    def send(order_id, sender_id, message_text):
        message = Message(
            order_id=order_id,
            sender_id=sender_id,
            message=message_text
        )
        db.session.add(message)
        db.session.commit()
        return message.id
    
    @staticmethod
    def get_by_order(order_id):
        from app.models.user import User
        return db.session.query(Message, User).join(User, Message.sender_id == User.id).filter(Message.order_id == order_id).order_by(Message.sent_date.asc()).all()