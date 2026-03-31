from flask_wtf import FlaskForm
from flask_wtf.file import FileField, FileAllowed
from wtforms import StringField, TextAreaField, FloatField, IntegerField, SelectField
from wtforms.validators import DataRequired, NumberRange, Length
from app.models.category import Category

class ProductForm(FlaskForm):
    name = StringField('Product Name', validators=[
        DataRequired(message='Product name is required'),
        Length(max=100)
    ])
    
    description = TextAreaField('Description', validators=[
        Length(max=500)
    ])
    
    price = FloatField('Price', validators=[
        DataRequired(message='Price is required'),
        NumberRange(min=0.01, message='Price must be greater than 0')
    ])
    
    category = SelectField('Category', choices=[], validators=[DataRequired(message='Please select a category')])

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        categories = Category.get_all() if Category.query.count() > 0 else []
        default_choices = [('', 'Select Category')]
        category_choices = [(c.name, c.name) for c in categories]
        self.category.choices = default_choices + category_choices

    
    size = StringField('Available Sizes', validators=[
        DataRequired(message='Sizes are required')
    ])
    
    color = StringField('Color', validators=[
        DataRequired(message='Color is required')
    ])
    
    stock = IntegerField('Stock Quantity', validators=[
        DataRequired(message='Stock quantity is required'),
        NumberRange(min=0, message='Stock cannot be negative')
    ])
    
    image = FileField('Product Image', validators=[
        FileAllowed(['jpg', 'jpeg', 'png', 'gif'], 'Images only!')
    ])