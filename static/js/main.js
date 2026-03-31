// Update cart count
function updateCartCount() {
    $.get('/api/cart-count', function(data) {
        $('#cart-count').text(data.count);
    });
}

// Add to cart functionality
$('.add-to-cart').click(function(e) {
    e.preventDefault();
    var productId = $(this).data('product-id');
    var quantity = 1;
    
    $.post('/add-to-cart/' + productId, {quantity: quantity}, function(data) {
        if (data.success) {
            showNotification('Product added to cart!', 'success');
            updateCartCount();
        }
    }).fail(function() {
        showNotification('Please login to add items to cart', 'warning');
    });
});

// Show notification
function showNotification(message, type) {
    var notification = $('<div class="alert alert-' + type + ' alert-dismissible fade show" role="alert">' +
        message +
        '<button type="button" class="btn-close" data-bs-dismiss="alert"></button>' +
        '</div>');
    
    $('.container').prepend(notification);
    
    setTimeout(function() {
        notification.alert('close');
    }, 3000);
}

// Form validation
function validateForm(formId) {
    var isValid = true;
    $(formId + ' [required]').each(function() {
        if (!$(this).val()) {
            $(this).addClass('is-invalid');
            isValid = false;
        } else {
            $(this).removeClass('is-invalid');
        }
    });
    return isValid;
}

// Password strength checker
function checkPasswordStrength(password) {
    var strength = 0;
    
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]+/)) strength++;
    if (password.match(/[A-Z]+/)) strength++;
    if (password.match(/[0-9]+/)) strength++;
    if (password.match(/[$@#&!]+/)) strength++;
    
    return strength;
}

// Update password strength indicator
$('#password').on('keyup', function() {
    var strength = checkPasswordStrength($(this).val());
    var indicator = $('#password-strength');
    
    if (strength <= 2) {
        indicator.html('Weak').css('color', 'red');
    } else if (strength <= 4) {
        indicator.html('Medium').css('color', 'orange');
    } else {
        indicator.html('Strong').css('color', 'green');
    }
});

// Confirm delete actions
$('.delete-confirm').click(function(e) {
    if (!confirm('Are you sure you want to delete this item?')) {
        e.preventDefault();
    }
});

// Live search for products
$('#search-products').on('keyup', function() {
    var query = $(this).val();
    
    if (query.length >= 3) {
        $.get('/api/search-products', {q: query}, function(data) {
            displaySearchResults(data);
        });
    }
});

function displaySearchResults(results) {
    var html = '';
    results.forEach(function(product) {
        html += '<a href="/product/' + product.id + '" class="list-group-item list-group-item-action">' +
                product.name + ' - $' + product.price +
                '</a>';
    });
    $('#search-results').html(html).show();
}

// Loader functionality
function showLoader() {
    $('.spinner-overlay').addClass('show');
}

function hideLoader() {
    $('.spinner-overlay').removeClass('show');
}

// Show loader on form submissions
$('form').submit(function() {
    showLoader();
});

// Hide loader on page load
$(window).on('load', function() {
    hideLoader();
});

// Update order status (admin)
$('.update-order-status').change(function() {
    var orderId = $(this).data('order-id');
    var status = $(this).val();
    
    $.post('/api/update-order-status', {
        order_id: orderId,
        status: status
    }, function(data) {
        if (data.success) {
            showNotification('Order status updated!', 'success');
        }
    });
});

// Product image preview
function readURL(input) {
    if (input.files && input.files[0]) {
        var reader = new FileReader();
        
        reader.onload = function(e) {
            $('#image-preview').attr('src', e.target.result).show();
        }
        
        reader.readAsDataURL(input.files[0]);
    }
}

$('#product-image').change(function() {
    readURL(this);
});

// Initialize tooltips
var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
var tooltipList = tooltipTriggerList.map(function(tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
});

// Cart quantity update
$('.update-cart-quantity').click(function() {
    var itemId = $(this).data('item-id');
    var quantity = $('#quantity-' + itemId).val();
    
    $.post('/update-cart/' + itemId, {quantity: quantity}, function() {
        location.reload();
    });
});

// Checkout form validation
$('#checkoutForm').submit(function(e) {
    if (!validateForm('#checkoutForm')) {
        e.preventDefault();
        showNotification('Please fill in all required fields', 'danger');
    }
});

// Smooth scroll
$('a[href*="#"]').click(function(e) {
    if (this.hash !== '') {
        e.preventDefault();
        var hash = this.hash;
        $('html, body').animate({
            scrollTop: $(hash).offset().top
        }, 800);
    }
});

// Back to top button
$(window).scroll(function() {
    if ($(this).scrollTop() > 100) {
        $('#back-to-top').fadeIn();
    } else {
        $('#back-to-top').fadeOut();
    }
});

$('#back-to-top').click(function() {
    $('html, body').animate({
        scrollTop: 0
    }, 600);
    return false;
});