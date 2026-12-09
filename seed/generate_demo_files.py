import os

# Create sample CSV catalog
csv_content = """SKU,Title,Category,Brand,Price,Stock,Material,Color,Description
NOR-2001,NordicWear Ultra-Comfort Organic Cotton T-Shirt,Clothing & Apparel,NordicWear,34.99,150,100% Organic Cotton,Matte Black,Engineered for high daily utility. Built with certified organic cotton.
APE-2002,ApexTech Active Noise Cancelling Headphones,Consumer Electronics,ApexTech,149.99,85,Anodized Aluminum / ABS,Navy Blue,ProNoise active noise cancellation with 40-hour battery life.
LUM-2003,LuminaLiving Minimalist Ceramic Pour-Over Coffee Maker,Home & Kitchen,LuminaLiving,42.50,60,Borosilicate Glass & Ceramic,Charcoal Gray,Handcrafted ceramic dripper with heat-resistant borosilicate flask.
VAN-2004,VanguardAudio Genuine Leather Slim Wallet,Fashion Accessories,VanguardAudio,29.00,210,Full Grain Genuine Leather,Olive Green,RFID blocking slim wallet with 8 card slots.
NOR-2014,NordicWear Waterproof Trail Jacket (Model 14),Clothing & Apparel,NordicWear,189.99,45,3-Layer Gore-Tex Nylon,Black,Waterproof rating 20,000mm hydrostatic head. Tested under ISO 811 standard.
"""

from build_pdf_catalog import create_supplier_catalog

print("Generating CSV catalog...")
# Create sample CSV catalog
csv_content = """SKU,Title,Category,Brand,Price,Stock,Material,Color,Description
NOR-2001,NordicWear Ultra-Comfort Organic Cotton T-Shirt,Clothing & Apparel,NordicWear,34.99,150,100% Organic Cotton,Matte Black,Engineered for high daily utility. Built with certified organic cotton.
APE-2002,ApexTech Active Noise Cancelling Headphones,Consumer Electronics,ApexTech,149.99,85,Anodized Aluminum / ABS,Navy Blue,ProNoise active noise cancellation with 40-hour battery life.
LUM-2003,LuminaLiving Minimalist Ceramic Pour-Over Coffee Maker,Home & Kitchen,LuminaLiving,42.50,60,Borosilicate Glass & Ceramic,Charcoal Gray,Handcrafted ceramic dripper with heat-resistant borosilicate flask.
VAN-2004,VanguardAudio Genuine Leather Slim Wallet,Fashion Accessories,VanguardAudio,29.00,210,Full Grain Genuine Leather,Olive Green,RFID blocking slim wallet with 8 card slots.
NOR-2014,NordicWear Waterproof Trail Jacket (Model 14),Clothing & Apparel,NordicWear,189.99,45,3-Layer Gore-Tex Nylon,Black,Waterproof rating 20,000mm hydrostatic head. Tested under ISO 811 standard.
"""

seed_dir = "c:/Users/asus/Desktop/AI SellerOS/seed"
public_dir = "c:/Users/asus/Desktop/AI SellerOS/frontend/public/sample_documents"
os.makedirs(seed_dir, exist_ok=True)
os.makedirs(public_dir, exist_ok=True)

csv_path = os.path.join(seed_dir, "sample_supplier_catalog.csv")
with open(csv_path, "w", encoding="utf-8") as f:
    f.write(csv_content)

csv_public_path = os.path.join(public_dir, "sample_supplier_catalog.csv")
with open(csv_public_path, "w", encoding="utf-8") as f:
    f.write(csv_content)

print("Generating PDF catalog...")
create_supplier_catalog()
print("Demo supplier files generated successfully!")

