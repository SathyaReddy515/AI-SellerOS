import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY

def create_supplier_catalog():
    seed_pdf_path = "c:/Users/asus/Desktop/AI SellerOS/seed/nordic_apparel_supplier_catalog_2026.pdf"
    public_pdf_path = "c:/Users/asus/Desktop/AI SellerOS/frontend/public/sample_documents/nordic_apparel_supplier_catalog_2026.pdf"

    os.makedirs(os.path.dirname(seed_pdf_path), exist_ok=True)
    os.makedirs(os.path.dirname(public_pdf_path), exist_ok=True)

    doc = SimpleDocTemplate(
        seed_pdf_path,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()

    # Custom styles
    primary_color = colors.HexColor("#0F172A")    # Slate 900
    accent_color = colors.HexColor("#0284C7")     # Sky 600
    subtext_color = colors.HexColor("#475569")    # Slate 600
    bg_light = colors.HexColor("#F8FAFC")         # Slate 50
    border_color = colors.HexColor("#E2E8F0")     # Slate 200

    title_style = ParagraphStyle(
        'CatalogTitle',
        parent=styles['Title'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.white,
        alignment=TA_LEFT
    )

    subtitle_style = ParagraphStyle(
        'CatalogSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#BAE6FD"),
        alignment=TA_LEFT
    )

    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=17,
        textColor=primary_color,
        spaceAfter=6
    )

    body_style = ParagraphStyle(
        'CatalogBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=primary_color
    )

    body_bold = ParagraphStyle(
        'CatalogBodyBold',
        parent=body_style,
        fontName='Helvetica-Bold'
    )

    badge_style = ParagraphStyle(
        'Badge',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=accent_color
    )

    story = []

    # Header Banner Block
    header_data = [
        [
            Paragraph("NORDIC & APEX TECH SUPPLIER CATALOG 2026", title_style),
            Paragraph("<b>DOC ID:</b> DOC-SPEC-NORDIC-2026-V4<br/><b>Date:</b> August 26, 2026<br/><b>Status:</b> Verified Demo Master", subtitle_style)
        ]
    ]
    header_table = Table(header_data, colWidths=[360, 180])
    header_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), primary_color),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('PADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 14),
        ('TOPPADDING', (0,0), (-1,-1), 14),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 14))

    # Control info box
    meta_data = [
        [
            Paragraph("<b>Supplier:</b> Nordic Global Sourcing Ltd.", body_style),
            Paragraph("<b>Target Channel:</b> Amazon / Shopify / Multi-Channel", body_style),
            Paragraph("<b>Currency:</b> USD ($)", body_style),
        ],
        [
            Paragraph("<b>Compliance Standard:</b> ISO 811 / GOTS Organic", body_style),
            Paragraph("<b>Warranty:</b> 1-2 Year Manufacturer Direct", body_style),
            Paragraph("<b>Total SKUs:</b> 8 Active Spec Items", body_style),
        ]
    ]
    meta_table = Table(meta_data, colWidths=[180, 180, 180])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), bg_light),
        ('BOX', (0,0), (-1,-1), 1, border_color),
        ('INNERGRID', (0,0), (-1,-1), 0.5, border_color),
        ('PADDING', (0,0), (-1,-1), 8),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 16))

    # Section 1: Apparel
    story.append(Paragraph("SECTION 1: APPAREL & OUTDOOR GEAR", section_heading))
    story.append(HRFlowable(width="100%", thickness=1.5, color=accent_color, spaceBefore=2, spaceAfter=10))

    products_apparel = [
        ("NOR-2001", "NordicWear Ultra-Comfort Organic Cotton T-Shirt", "Clothing & Apparel > Men's Tops > T-Shirts", "NordicWear", "$34.99", "100% Organic Cotton (GOTS Certified)", "Matte Black, Navy Blue, Charcoal, Olive Green", "2-Year Manufacturer", "Section 3.2 Material Composition: Primary chassis consists of certified 100% Organic Cotton. Engineered for high daily utility."),
        ("NOR-2014", "NordicWear Waterproof Trail Jacket (Model 14)", "Clothing & Apparel > Outerwear > Jackets", "NordicWear", "$189.99", "3-Layer Gore-Tex Nylon Membrane", "Black, Forest Green, Alpine Red", "2-Year Manufacturer", "Section 4.2 Waterproof Test Results: Shell tested according to ISO 811 standard yielding 20,000mm water column resistance."),
        ("NOR-3088", "NordicWear Alpine Thermal Fleece Pullover", "Clothing & Apparel > Outerwear > Fleece", "NordicWear", "$79.99", "100% Recycled Polartec Polyester Microfleece", "Heather Gray, Deep Navy, Ochre", "1-Year Manufacturer", "Section 4.8 Thermal Insulation: High warmth-to-weight ratio fleece rated for sub-zero outdoor conditions.")
    ]

    for sku, title, cat, brand, price, mat, colors_opt, warranty, evidence in products_apparel:
        p_table_data = [
            [
                Paragraph(f"<b>SKU:</b> <font color='#0284C7'>{sku}</font>", body_style),
                Paragraph(f"<b>Title:</b> <b>{title}</b>", body_style),
                Paragraph(f"<b>MSRP:</b> <font color='#15803D'><b>{price}</b></font>", ParagraphStyle('Price', parent=body_style, alignment=TA_RIGHT))
            ],
            [
                Paragraph(f"<b>Brand:</b> {brand}", body_style),
                Paragraph(f"<b>Category:</b> {cat}", body_style),
                Paragraph(f"<b>Warranty:</b> {warranty}", body_style)
            ],
            [
                Paragraph(f"<b>Material:</b> {mat}", body_style),
                Paragraph(f"<b>Colors:</b> {colors_opt}", body_style),
                Paragraph("", body_style)
            ],
            [
                Paragraph(f"<b>Grounded Technical Citation:</b> <i>{evidence}</i>", ParagraphStyle('Cite', parent=body_style, fontSize=8, textColor=subtext_color)),
                "", ""
            ]
        ]
        t = Table(p_table_data, colWidths=[120, 280, 140])
        t.setStyle(TableStyle([
            ('SPAN', (0,3), (2,3)),
            ('BACKGROUND', (0,0), (-1,-1), colors.white),
            ('BOX', (0,0), (-1,-1), 1, border_color),
            ('LINEBELOW', (0,0), (-1,0), 0.5, border_color),
            ('LINEBELOW', (0,1), (-1,1), 0.5, border_color),
            ('LINEBELOW', (0,2), (-1,2), 0.5, border_color),
            ('BACKGROUND', (0,3), (2,3), bg_light),
            ('PADDING', (0,0), (-1,-1), 6),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ]))
        story.append(KeepTogether([t, Spacer(1, 10)]))

    story.append(Spacer(1, 10))

    # Section 2: Consumer Electronics
    story.append(Paragraph("SECTION 2: CONSUMER ELECTRONICS & AUDIO", section_heading))
    story.append(HRFlowable(width="100%", thickness=1.5, color=accent_color, spaceBefore=2, spaceAfter=10))

    products_electronics = [
        ("APE-2002", "ApexTech Active Noise Cancelling Headphones Pro", "Consumer Electronics > Audio > Headphones", "ApexTech", "$149.99", "Anodized Aluminum / Recycled Polycarbonate", "Navy Blue, Matte Black, Silver", "1-Year ApexTech Hardware", "Section 5.1 Chassis Spec: Earbud/Headphone casing utilizes high-durability recycled polycarbonate with touch-conductive anodized aluminum caps. 40h ANC battery."),
        ("APE-2007", "ApexTech Wireless Earbuds X (Sweatproof)", "Consumer Electronics > Audio > Earbuds", "ApexTech", "$89.99", "Recycled Polycarbonate & Silicone Seals", "Jet Black, Glacier White", "1-Year ApexTech Hardware", "Section 5.4 Ingress Rating: Certified IPX7 sweatproof and waterproof standard under IEC 60529."),
        ("APE-4010", "ApexTech Smart Fitness Tracker Ultra", "Consumer Electronics > Wearables > Trackers", "ApexTech", "$119.99", "Aerospace Grade Aluminum & TPU Strap", "Midnight Black, Coral Blue", "1-Year ApexTech Hardware", "Section 6.1 Display & Sensors: 1.4-inch AMOLED touch display with continuous optical heart rate and SpO2 sensor.")
    ]

    for sku, title, cat, brand, price, mat, colors_opt, warranty, evidence in products_electronics:
        p_table_data = [
            [
                Paragraph(f"<b>SKU:</b> <font color='#0284C7'>{sku}</font>", body_style),
                Paragraph(f"<b>Title:</b> <b>{title}</b>", body_style),
                Paragraph(f"<b>MSRP:</b> <font color='#15803D'><b>{price}</b></font>", ParagraphStyle('Price', parent=body_style, alignment=TA_RIGHT))
            ],
            [
                Paragraph(f"<b>Brand:</b> {brand}", body_style),
                Paragraph(f"<b>Category:</b> {cat}", body_style),
                Paragraph(f"<b>Warranty:</b> {warranty}", body_style)
            ],
            [
                Paragraph(f"<b>Material/Specs:</b> {mat}", body_style),
                Paragraph(f"<b>Colors:</b> {colors_opt}", body_style),
                Paragraph("", body_style)
            ],
            [
                Paragraph(f"<b>Grounded Technical Citation:</b> <i>{evidence}</i>", ParagraphStyle('Cite', parent=body_style, fontSize=8, textColor=subtext_color)),
                "", ""
            ]
        ]
        t = Table(p_table_data, colWidths=[120, 280, 140])
        t.setStyle(TableStyle([
            ('SPAN', (0,3), (2,3)),
            ('BACKGROUND', (0,0), (-1,-1), colors.white),
            ('BOX', (0,0), (-1,-1), 1, border_color),
            ('LINEBELOW', (0,0), (-1,0), 0.5, border_color),
            ('LINEBELOW', (0,1), (-1,1), 0.5, border_color),
            ('LINEBELOW', (0,2), (-1,2), 0.5, border_color),
            ('BACKGROUND', (0,3), (2,3), bg_light),
            ('PADDING', (0,0), (-1,-1), 6),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ]))
        story.append(KeepTogether([t, Spacer(1, 10)]))

    story.append(Spacer(1, 10))

    # Section 3: Home & Kitchen & Accessories
    story.append(Paragraph("SECTION 3: HOME & FASHION ACCESSORIES", section_heading))
    story.append(HRFlowable(width="100%", thickness=1.5, color=accent_color, spaceBefore=2, spaceAfter=10))

    products_other = [
        ("LUM-2003", "LuminaLiving Minimalist Ceramic Pour-Over Coffee Maker", "Home & Kitchen > Coffee & Tea > Pour-Over", "LuminaLiving", "$42.50", "Borosilicate Glass & Glazed Ceramic", "Charcoal Gray, Pure White", "Lifetime Craftsmanship", "Section 7.3 Thermal Shock Test: High-grade borosilicate flask resists temperature deltas up to 150°C. 750 mL capacity."),
        ("VAN-2004", "VanguardAudio Genuine Leather Slim Wallet", "Fashion Accessories > Wallets", "VanguardAudio", "$29.00", "Full Grain Genuine Leather & RFID Mesh", "Olive Green, Saddle Brown, Onyx", "2-Year Limited", "Section 8.1 RFID Shielding: Integrated metallic layer blocks 13.56 MHz frequencies to protect credit cards.")
    ]

    for sku, title, cat, brand, price, mat, colors_opt, warranty, evidence in products_other:
        p_table_data = [
            [
                Paragraph(f"<b>SKU:</b> <font color='#0284C7'>{sku}</font>", body_style),
                Paragraph(f"<b>Title:</b> <b>{title}</b>", body_style),
                Paragraph(f"<b>MSRP:</b> <font color='#15803D'><b>{price}</b></font>", ParagraphStyle('Price', parent=body_style, alignment=TA_RIGHT))
            ],
            [
                Paragraph(f"<b>Brand:</b> {brand}", body_style),
                Paragraph(f"<b>Category:</b> {cat}", body_style),
                Paragraph(f"<b>Warranty:</b> {warranty}", body_style)
            ],
            [
                Paragraph(f"<b>Material/Specs:</b> {mat}", body_style),
                Paragraph(f"<b>Colors:</b> {colors_opt}", body_style),
                Paragraph("", body_style)
            ],
            [
                Paragraph(f"<b>Grounded Technical Citation:</b> <i>{evidence}</i>", ParagraphStyle('Cite', parent=body_style, fontSize=8, textColor=subtext_color)),
                "", ""
            ]
        ]
        t = Table(p_table_data, colWidths=[120, 280, 140])
        t.setStyle(TableStyle([
            ('SPAN', (0,3), (2,3)),
            ('BACKGROUND', (0,0), (-1,-1), colors.white),
            ('BOX', (0,0), (-1,-1), 1, border_color),
            ('LINEBELOW', (0,0), (-1,0), 0.5, border_color),
            ('LINEBELOW', (0,1), (-1,1), 0.5, border_color),
            ('LINEBELOW', (0,2), (-1,2), 0.5, border_color),
            ('BACKGROUND', (0,3), (2,3), bg_light),
            ('PADDING', (0,0), (-1,-1), 6),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ]))
        story.append(KeepTogether([t, Spacer(1, 10)]))

    story.append(Spacer(1, 14))

    # Summary table
    story.append(Paragraph("CATALOG SKU QUICK SUMMARY MATRIX", section_heading))
    story.append(HRFlowable(width="100%", thickness=1.5, color=accent_color, spaceBefore=2, spaceAfter=8))

    summary_headers = [Paragraph("<b>SKU</b>", body_bold), Paragraph("<b>Product Name</b>", body_bold), Paragraph("<b>Category</b>", body_bold), Paragraph("<b>Price</b>", body_bold)]
    summary_rows = [summary_headers]
    all_products = products_apparel + products_electronics + products_other
    for sku, title, cat, brand, price, _, _, _, _ in all_products:
        summary_rows.append([
            Paragraph(f"<font color='#0284C7'><b>{sku}</b></font>", body_style),
            Paragraph(title, body_style),
            Paragraph(cat, body_style),
            Paragraph(f"<b>{price}</b>", body_style)
        ])
    
    summary_table = Table(summary_rows, colWidths=[80, 230, 160, 70])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), primary_color),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('BOX', (0,0), (-1,-1), 1, border_color),
        ('INNERGRID', (0,0), (-1,-1), 0.5, border_color),
        ('PADDING', (0,0), (-1,-1), 5),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, bg_light])
    ]))
    story.append(summary_table)

    doc.build(story)

    # Copy to public path as well
    with open(seed_pdf_path, 'rb') as f_in:
        pdf_data = f_in.read()
    with open(public_pdf_path, 'wb') as f_out:
        f_out.write(pdf_data)

    print(f"Generated PDF catalog at {seed_pdf_path} ({len(pdf_data)} bytes)")
    print(f"Copied to public web directory at {public_pdf_path}")

if __name__ == "__main__":
    create_supplier_catalog()
