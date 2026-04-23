with open('models.py', 'r') as f:
    text = f.read()

text = text.replace('Column(String,', 'Column(String(255),')
text = text.replace('Column(String)', 'Column(String(255))')

with open('models.py', 'w') as f:
    f.write(text)

print("Done")
