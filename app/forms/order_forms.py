from flask_wtf import FlaskForm
from wtforms import SelectField, TextAreaField, SubmitField, StringField
from wtforms.validators import DataRequired, Length

class CheckoutForm(FlaskForm):
    shipping_address = TextAreaField('Shipping Address', validators=[
        DataRequired(message='Shipping address is required'),
        Length(min=10, message='Please provide a complete address')
    ])
    
    payment_method = SelectField('Payment Method', choices=[
        ('credit_card', 'Credit Card'),
        ('debit_card', 'Debit Card'),
        ('paypal', 'PayPal'),
        ('cash_on_delivery', 'Cash on Delivery')
    ], validators=[DataRequired(message='Please select a payment method')])
    
    submit = SubmitField('Place Order')

class UpdateOrderForm(FlaskForm):
    status = SelectField('Order Status', choices=[
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled')
    ], validators=[DataRequired(message='Please select a status')])
    
    admin_message = TextAreaField('Message to Customer', validators=[
        Length(max=500)
    ])
    
    submit = SubmitField('Update Order')