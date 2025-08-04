#!/usr/bin/env python3
import re
import os

def remove_language_attributes(file_path):
    """Remove data-pn and data-sd attributes from HTML file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Remove data-pn attributes (Punjabi)
        content = re.sub(r'\s+data-pn="[^"]*"', '', content)
        
        # Remove data-sd attributes (Sindhi)  
        content = re.sub(r'\s+data-sd="[^"]*"', '', content)
        
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
            
        print(f"Processed: {file_path}")
        
    except Exception as e:
        print(f"Error processing {file_path}: {e}")

def main():
    # List of HTML files to process
    html_files = [
        'index.html',
        'pages/login.html',
        'pages/register.html',
        'pages/cart.html',
        'pages/farmer-dashboard.html',
        'pages/features.html',
        'agribid-checkout.html',
        'agribid-product.html', 
        'agribid-shop.html'
    ]
    
    for file_path in html_files:
        if os.path.exists(file_path):
            remove_language_attributes(file_path)
        else:
            print(f"File not found: {file_path}")

if __name__ == "__main__":
    main()
