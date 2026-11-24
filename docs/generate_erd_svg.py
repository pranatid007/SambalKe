import os

svg_content = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 840" width="1280" height="840" style="background:#FAF8F5; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <defs>
    <!-- Drop Shadow Filter -->
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="112%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#1C1917" flood-opacity="0.07"/>
    </filter>
    <filter id="cardShadow" x="-3%" y="-3%" width="106%" height="108%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#1C1917" flood-opacity="0.06"/>
    </filter>
    
    <!-- Arrow Markers -->
    <marker id="arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 8 5 L 0 9 z" fill="#8B1E2B" />
    </marker>
    <marker id="arrowGreen" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 8 5 L 0 9 z" fill="#15803D" />
    </marker>
    <marker id="arrowIndigo" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 8 5 L 0 9 z" fill="#4F46E5" />
    </marker>
    <marker id="dot" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6">
      <circle cx="5" cy="5" r="3" fill="#8B1E2B" />
    </marker>
  </defs>

  <!-- Canvas Header -->
  <rect x="0" y="0" width="1280" height="96" fill="#8B1E2B"/>
  <rect x="0" y="92" width="1280" height="4" fill="#D4AF37"/>
  
  <text x="40" y="42" font-size="24" font-weight="700" fill="#FFFFFF" letter-spacing="0.5">SambalKe Studio Manager — Relational Database ERD</text>
  <text x="40" y="68" font-size="13" font-weight="400" fill="#FCE7F3" opacity="0.9">Neon PostgreSQL Architecture • 3-Tier Relational Schema (Customers, Orders, Order Items, Catalogue)</text>
  <rect x="1100" y="30" width="140" height="34" rx="17" fill="#701520" stroke="#D4AF37" stroke-width="1.5"/>
  <text x="1170" y="52" font-size="12" font-weight="700" fill="#FFFBEB" text-anchor="middle">Neon Postgres</text>

  <!-- ========================================== -->
  <!-- TABLE 1: CUSTOMERS (X: 40, Y: 130)        -->
  <!-- ========================================== -->
  <g transform="translate(40, 130)" filter="url(#cardShadow)">
    <rect width="260" height="650" rx="12" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="1.5"/>
    <!-- Header -->
    <path d="M 0 12 Q 0 0 12 0 L 248 0 Q 260 0 260 12 L 260 52 L 0 52 Z" fill="#15803D"/>
    <text x="16" y="32" font-size="16" font-weight="700" fill="#FFFFFF">customers</text>
    <text x="244" y="32" font-size="11" font-weight="600" fill="#DCFCE7" text-anchor="end">Directory</text>
    <line x1="0" y1="52" x2="260" y2="52" stroke="#166534" stroke-width="1"/>

    <!-- Columns -->
    <!-- id -->
    <rect x="0" y="53" width="260" height="34" fill="#F0FDF4"/>
    <rect x="12" y="62" width="26" height="16" rx="3" fill="#15803D"/>
    <text x="25" y="74" font-size="9" font-weight="800" fill="#FFFFFF" text-anchor="middle">PK</text>
    <text x="46" y="75" font-size="13" font-weight="700" fill="#166534">id</text>
    <text x="248" y="75" font-size="11" font-weight="500" fill="#65A30D" text-anchor="end">VARCHAR(50)</text>

    <!-- name -->
    <rect x="0" y="87" width="260" height="32" fill="#FFFFFF"/>
    <text x="16" y="108" font-size="12.5" font-weight="600" fill="#1C1917">name</text>
    <text x="248" y="108" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(255) NN</text>

    <!-- phone -->
    <rect x="0" y="119" width="260" height="32" fill="#FAF8F5"/>
    <text x="16" y="140" font-size="12.5" font-weight="500" fill="#1C1917">phone</text>
    <text x="248" y="140" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(50)</text>

    <!-- email -->
    <rect x="0" y="151" width="260" height="32" fill="#FFFFFF"/>
    <text x="16" y="172" font-size="12.5" font-weight="500" fill="#1C1917">email</text>
    <text x="248" y="172" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(255)</text>

    <!-- address -->
    <rect x="0" y="183" width="260" height="32" fill="#FAF8F5"/>
    <text x="16" y="204" font-size="12.5" font-weight="500" fill="#1C1917">address</text>
    <text x="248" y="204" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">TEXT</text>

    <!-- city -->
    <rect x="0" y="215" width="260" height="32" fill="#FFFFFF"/>
    <text x="16" y="236" font-size="12.5" font-weight="500" fill="#1C1917">city</text>
    <text x="248" y="236" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(100)</text>

    <!-- state -->
    <rect x="0" y="247" width="260" height="32" fill="#FAF8F5"/>
    <text x="16" y="268" font-size="12.5" font-weight="500" fill="#1C1917">state</text>
    <text x="248" y="268" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(100)</text>

    <!-- pincode -->
    <rect x="0" y="279" width="260" height="32" fill="#FFFFFF"/>
    <text x="16" y="300" font-size="12.5" font-weight="500" fill="#1C1917">pincode</text>
    <text x="248" y="300" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(20)</text>

    <!-- relation -->
    <rect x="0" y="311" width="260" height="32" fill="#FAF8F5"/>
    <text x="16" y="332" font-size="12.5" font-weight="500" fill="#1C1917">relation</text>
    <text x="248" y="332" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(100)</text>

    <!-- channel -->
    <rect x="0" y="343" width="260" height="32" fill="#FFFFFF"/>
    <text x="16" y="364" font-size="12.5" font-weight="500" fill="#1C1917">channel</text>
    <text x="248" y="364" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(100)</text>

    <!-- created_at -->
    <rect x="0" y="375" width="260" height="32" fill="#FAF8F5"/>
    <text x="16" y="396" font-size="12" font-weight="500" fill="#78716C">created_at</text>
    <text x="248" y="396" font-size="11" font-weight="400" fill="#A8A29E" text-anchor="end">TIMESTAMPTZ</text>

    <!-- updated_at -->
    <rect x="0" y="407" width="260" height="32" fill="#FFFFFF"/>
    <text x="16" y="428" font-size="12" font-weight="500" fill="#78716C">updated_at</text>
    <text x="248" y="428" font-size="11" font-weight="400" fill="#A8A29E" text-anchor="end">TIMESTAMPTZ</text>

    <!-- Footer Description Box -->
    <rect x="12" y="450" width="236" height="186" rx="8" fill="#F8FAFC" stroke="#E2E8F0"/>
    <text x="24" y="474" font-size="11.5" font-weight="700" fill="#0F172A">Customer Insights:</text>
    <text x="24" y="496" font-size="10.5" fill="#475569">• Stores buyer profiles &amp; history</text>
    <text x="24" y="516" font-size="10.5" fill="#475569">• Relation tracking (e.g. Mother-PD)</text>
    <text x="24" y="536" font-size="10.5" fill="#475569">• Channel (WhatsApp, IG, Store)</text>
    <text x="24" y="556" font-size="10.5" fill="#475569">• Auto-generates deterministic ID:</text>
    <rect x="24" y="568" width="212" height="24" rx="4" fill="#E2E8F0"/>
    <text x="130" y="584" font-size="10" font-family="monospace" font-weight="600" fill="#334155" text-anchor="middle">cust_{name}_{phoneLast4}</text>
    <text x="24" y="614" font-size="10.5" fill="#059669" font-weight="600">✓ Deduplicated on checkout</text>
  </g>

  <!-- ========================================== -->
  <!-- TABLE 2: ORDERS (X: 345, Y: 130)          -->
  <!-- ========================================== -->
  <g transform="translate(345, 130)" filter="url(#cardShadow)">
    <rect width="280" height="650" rx="12" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="1.5"/>
    <!-- Header -->
    <path d="M 0 12 Q 0 0 12 0 L 268 0 Q 280 0 280 12 L 280 52 L 0 52 Z" fill="#8B1E2B"/>
    <text x="16" y="32" font-size="16" font-weight="700" fill="#FFFFFF">orders</text>
    <text x="264" y="32" font-size="11" font-weight="600" fill="#FCE7F3" text-anchor="end">Order Header</text>
    <line x1="0" y1="52" x2="280" y2="52" stroke="#701520" stroke-width="1"/>

    <!-- Columns -->
    <!-- id -->
    <rect x="0" y="53" width="280" height="34" fill="#FEF2F2"/>
    <rect x="12" y="62" width="26" height="16" rx="3" fill="#8B1E2B"/>
    <text x="25" y="74" font-size="9" font-weight="800" fill="#FFFFFF" text-anchor="middle">PK</text>
    <text x="46" y="75" font-size="13" font-weight="700" fill="#8B1E2B">id</text>
    <text x="268" y="75" font-size="11" font-weight="500" fill="#991B1B" text-anchor="end">VARCHAR(50)</text>

    <!-- customer_id -->
    <rect x="0" y="87" width="280" height="32" fill="#F0FDF4"/>
    <rect x="12" y="95" width="26" height="16" rx="3" fill="#15803D"/>
    <text x="25" y="107" font-size="9" font-weight="800" fill="#FFFFFF" text-anchor="middle">FK</text>
    <text x="46" y="108" font-size="12.5" font-weight="700" fill="#166534">customer_id</text>
    <text x="268" y="108" font-size="11" font-weight="500" fill="#15803D" text-anchor="end">→ customers(id)</text>

    <!-- order_date -->
    <rect x="0" y="119" width="280" height="32" fill="#FAF8F5"/>
    <text x="16" y="140" font-size="12.5" font-weight="600" fill="#1C1917">order_date</text>
    <text x="268" y="140" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">DATE NOT NULL</text>

    <!-- status -->
    <rect x="0" y="151" width="280" height="32" fill="#FFFFFF"/>
    <text x="16" y="172" font-size="12.5" font-weight="600" fill="#1C1917">status</text>
    <text x="268" y="172" font-size="11" font-weight="500" fill="#C2410C" text-anchor="end">VARCHAR(50) [pending..]</text>

    <!-- source -->
    <rect x="0" y="183" width="280" height="32" fill="#FAF8F5"/>
    <text x="16" y="204" font-size="12.5" font-weight="500" fill="#1C1917">source</text>
    <text x="268" y="204" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(100)</text>

    <!-- total_amount -->
    <rect x="0" y="215" width="280" height="32" fill="#FFFFFF"/>
    <text x="16" y="236" font-size="12.5" font-weight="700" fill="#1C1917">total_amount</text>
    <text x="268" y="236" font-size="11" font-weight="600" fill="#047857" text-anchor="end">NUMERIC(10,2)</text>

    <!-- payment_method -->
    <rect x="0" y="247" width="280" height="32" fill="#FAF8F5"/>
    <text x="16" y="268" font-size="12.5" font-weight="500" fill="#1C1917">payment_method</text>
    <text x="268" y="268" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(100)</text>

    <!-- payment_status -->
    <rect x="0" y="279" width="280" height="32" fill="#FFFFFF"/>
    <text x="16" y="300" font-size="12.5" font-weight="500" fill="#1C1917">payment_status</text>
    <text x="268" y="300" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(50) [Paid..]</text>

    <!-- courier -->
    <rect x="0" y="311" width="280" height="32" fill="#FAF8F5"/>
    <text x="16" y="332" font-size="12.5" font-weight="500" fill="#1C1917">courier</text>
    <text x="268" y="332" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(100)</text>

    <!-- tracking_number -->
    <rect x="0" y="343" width="280" height="32" fill="#FFFFFF"/>
    <text x="16" y="364" font-size="12.5" font-weight="500" fill="#1C1917">tracking_number</text>
    <text x="268" y="364" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(100)</text>

    <!-- tracking_url -->
    <rect x="0" y="375" width="280" height="32" fill="#FAF8F5"/>
    <text x="16" y="396" font-size="12.5" font-weight="500" fill="#1C1917">tracking_url</text>
    <text x="268" y="396" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">TEXT</text>

    <!-- shipping_date -->
    <rect x="0" y="407" width="280" height="32" fill="#FFFFFF"/>
    <text x="16" y="428" font-size="12.5" font-weight="500" fill="#1C1917">shipping_date</text>
    <text x="268" y="428" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">DATE</text>

    <!-- shipping_cost -->
    <rect x="0" y="439" width="280" height="32" fill="#FAF8F5"/>
    <text x="16" y="460" font-size="12.5" font-weight="500" fill="#1C1917">shipping_cost</text>
    <text x="268" y="460" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">NUMERIC(10,2)</text>

    <!-- notes -->
    <rect x="0" y="471" width="280" height="32" fill="#FFFFFF"/>
    <text x="16" y="492" font-size="12.5" font-weight="500" fill="#1C1917">notes</text>
    <text x="268" y="492" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">TEXT</text>

    <!-- created_at & updated_at -->
    <rect x="0" y="503" width="280" height="32" fill="#FAF8F5"/>
    <text x="16" y="524" font-size="12" font-weight="500" fill="#78716C">created_at / updated_at</text>
    <text x="268" y="524" font-size="11" font-weight="400" fill="#A8A29E" text-anchor="end">TIMESTAMPTZ</text>

    <!-- Bottom Highlights -->
    <rect x="12" y="546" width="256" height="90" rx="8" fill="#FFF1F2" stroke="#FECDD3"/>
    <text x="24" y="568" font-size="11" font-weight="700" fill="#9F1239">Workflow Status Pipeline:</text>
    <text x="24" y="588" font-size="10" font-weight="600" fill="#BE123C">⏳ Pending  →  ✂️ Ready  →  🚚 Shipped  →  ✓ Delivered</text>
    <text x="24" y="612" font-size="10" fill="#475569">Automated WhatsApp dispatch notification trigger</text>
    <text x="24" y="626" font-size="10" fill="#475569">Integrated Courier Tracking &amp; Waybill links</text>
  </g>

  <!-- ========================================== -->
  <!-- TABLE 3: ORDER_ITEMS (X: 670, Y: 130)     -->
  <!-- ========================================== -->
  <g transform="translate(670, 130)" filter="url(#cardShadow)">
    <rect width="275" height="650" rx="12" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="1.5"/>
    <!-- Header -->
    <path d="M 0 12 Q 0 0 12 0 L 263 0 Q 275 0 275 12 L 275 52 L 0 52 Z" fill="#B45309"/>
    <text x="16" y="32" font-size="16" font-weight="700" fill="#FFFFFF">order_items</text>
    <text x="259" y="32" font-size="11" font-weight="600" fill="#FEF3C7" text-anchor="end">Line Items (1:N)</text>
    <line x1="0" y1="52" x2="275" y2="52" stroke="#92400E" stroke-width="1"/>

    <!-- Columns -->
    <!-- id -->
    <rect x="0" y="53" width="275" height="34" fill="#FFFBEB"/>
    <rect x="12" y="62" width="26" height="16" rx="3" fill="#B45309"/>
    <text x="25" y="74" font-size="9" font-weight="800" fill="#FFFFFF" text-anchor="middle">PK</text>
    <text x="46" y="75" font-size="13" font-weight="700" fill="#92400E">id</text>
    <text x="263" y="75" font-size="11" font-weight="500" fill="#B45309" text-anchor="end">SERIAL (INTEGER)</text>

    <!-- order_id -->
    <rect x="0" y="87" width="275" height="32" fill="#FEF2F2"/>
    <rect x="12" y="95" width="26" height="16" rx="3" fill="#8B1E2B"/>
    <text x="25" y="107" font-size="9" font-weight="800" fill="#FFFFFF" text-anchor="middle">FK</text>
    <text x="46" y="108" font-size="12.5" font-weight="700" fill="#8B1E2B">order_id</text>
    <text x="263" y="108" font-size="11" font-weight="500" fill="#DC2626" text-anchor="end">→ orders(id) [CASCADE]</text>

    <!-- product_id -->
    <rect x="0" y="119" width="275" height="32" fill="#EEF2FF"/>
    <rect x="12" y="127" width="26" height="16" rx="3" fill="#4F46E5"/>
    <text x="25" y="139" font-size="9" font-weight="800" fill="#FFFFFF" text-anchor="middle">REF</text>
    <text x="46" y="140" font-size="12.5" font-weight="700" fill="#4338CA">product_id</text>
    <text x="263" y="140" font-size="11" font-weight="500" fill="#4F46E5" text-anchor="end">→ catalogue slug</text>

    <!-- product_name -->
    <rect x="0" y="151" width="275" height="32" fill="#FFFFFF"/>
    <text x="16" y="172" font-size="12.5" font-weight="700" fill="#1C1917">product_name</text>
    <text x="263" y="172" font-size="11" font-weight="500" fill="#78716C" text-anchor="end">VARCHAR(255) [Snapshot]</text>

    <!-- edition -->
    <rect x="0" y="183" width="275" height="32" fill="#FAF8F5"/>
    <text x="16" y="204" font-size="12.5" font-weight="600" fill="#1C1917">edition</text>
    <text x="263" y="204" font-size="11" font-weight="500" fill="#D97706" text-anchor="end">VARCHAR(50) [Luxe/Prem]</text>

    <!-- bag_type -->
    <rect x="0" y="215" width="275" height="32" fill="#FFFFFF"/>
    <text x="16" y="236" font-size="12.5" font-weight="600" fill="#1C1917">bag_type</text>
    <text x="263" y="236" font-size="11" font-weight="500" fill="#78716C" text-anchor="end">VARCHAR(100) [Hobo/Tote]</text>

    <!-- size -->
    <rect x="0" y="247" width="275" height="32" fill="#FAF8F5"/>
    <text x="16" y="268" font-size="12.5" font-weight="500" fill="#1C1917">size</text>
    <text x="263" y="268" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">VARCHAR(50) [Std/Lg]</text>

    <!-- quantity -->
    <rect x="0" y="279" width="275" height="32" fill="#FFFFFF"/>
    <text x="16" y="300" font-size="12.5" font-weight="600" fill="#1C1917">quantity</text>
    <text x="263" y="300" font-size="11" font-weight="500" fill="#78716C" text-anchor="end">INTEGER DEFAULT 1</text>

    <!-- unit_price -->
    <rect x="0" y="311" width="275" height="32" fill="#FAF8F5"/>
    <text x="16" y="332" font-size="12.5" font-weight="700" fill="#047857">unit_price</text>
    <text x="263" y="332" font-size="11" font-weight="600" fill="#059669" text-anchor="end">NUMERIC(10,2) [Locked]</text>

    <!-- image_url -->
    <rect x="0" y="343" width="275" height="32" fill="#FFFFFF"/>
    <text x="16" y="364" font-size="12.5" font-weight="500" fill="#1C1917">image_url</text>
    <text x="263" y="364" font-size="11" font-weight="400" fill="#78716C" text-anchor="end">TEXT (CDN Path)</text>

    <!-- created_at -->
    <rect x="0" y="375" width="275" height="32" fill="#FAF8F5"/>
    <text x="16" y="396" font-size="12" font-weight="500" fill="#78716C">created_at</text>
    <text x="263" y="396" font-size="11" font-weight="400" fill="#A8A29E" text-anchor="end">TIMESTAMPTZ</text>

    <!-- Architectural Snapshot Callout -->
    <rect x="12" y="420" width="251" height="216" rx="8" fill="#FFFBEB" stroke="#FDE68A"/>
    <text x="24" y="444" font-size="11.5" font-weight="700" fill="#92400E">Why Dedicated Order Items?</text>
    <text x="24" y="466" font-size="10.5" fill="#78350F">• 1-to-Many Multi-Item Orders:</text>
    <text x="34" y="484" font-size="10" fill="#92400E">Allows buying Tote + Potli + Hobo</text>
    <text x="24" y="506" font-size="10.5" fill="#78350F">• Historical Price Snapshot:</text>
    <text x="34" y="524" font-size="10" fill="#92400E">Locks price &amp; edition at purchase</text>
    <text x="34" y="540" font-size="10" fill="#92400E">Catalog price edits never alter past orders</text>
    <text x="24" y="562" font-size="10.5" fill="#78350F">• Clean Foreign Key Cascade:</text>
    <text x="34" y="580" font-size="10" fill="#92400E">Deleting test orders clears items cleanly</text>
    <rect x="24" y="596" width="227" height="26" rx="4" fill="#FDE68A"/>
    <text x="137" y="613" font-size="10" font-weight="700" fill="#78350F" text-anchor="middle">✓ Filterable by Weave &amp; Form Factor</text>
  </g>

  <!-- ========================================== -->
  <!-- TABLE 4: CATALOGUE (X: 980, Y: 130)       -->
  <!-- ========================================== -->
  <g transform="translate(980, 130)" filter="url(#cardShadow)">
    <rect width="260" height="650" rx="12" fill="#FFFFFF" stroke="#E7E5E4" stroke-width="1.5"/>
    <!-- Header -->
    <path d="M 0 12 Q 0 0 12 0 L 248 0 Q 260 0 260 12 L 260 52 L 0 52 Z" fill="#4338CA"/>
    <text x="16" y="32" font-size="16" font-weight="700" fill="#FFFFFF">catalogue</text>
    <text x="244" y="32" font-size="11" font-weight="600" fill="#E0E7FF" text-anchor="end">Store Data (JSONB)</text>
    <line x1="0" y1="52" x2="260" y2="52" stroke="#3730A3" stroke-width="1"/>

    <!-- Columns -->
    <!-- key -->
    <rect x="0" y="53" width="260" height="34" fill="#EEF2FF"/>
    <rect x="12" y="62" width="26" height="16" rx="3" fill="#4338CA"/>
    <text x="25" y="74" font-size="9" font-weight="800" fill="#FFFFFF" text-anchor="middle">PK</text>
    <text x="46" y="75" font-size="13" font-weight="700" fill="#3730A3">key</text>
    <text x="248" y="75" font-size="11" font-weight="500" fill="#4338CA" text-anchor="end">VARCHAR(50)</text>

    <!-- data -->
    <rect x="0" y="87" width="260" height="32" fill="#FFFFFF"/>
    <text x="16" y="108" font-size="12.5" font-weight="700" fill="#1C1917">data</text>
    <text x="248" y="108" font-size="11" font-weight="600" fill="#4F46E5" text-anchor="end">JSONB NOT NULL</text>

    <!-- updated_at -->
    <rect x="0" y="119" width="260" height="32" fill="#FAF8F5"/>
    <text x="16" y="140" font-size="12" font-weight="500" fill="#78716C">updated_at</text>
    <text x="248" y="140" font-size="11" font-weight="400" fill="#A8A29E" text-anchor="end">TIMESTAMPTZ</text>

    <!-- Partitioned Sub-Entities in JSONB -->
    <rect x="12" y="165" width="236" height="471" rx="8" fill="#F5F3FF" stroke="#DDD6FE"/>
    <text x="24" y="190" font-size="11.5" font-weight="700" fill="#4C1D95">Catalogue Key Partitions:</text>
    
    <!-- Item 1: prints -->
    <rect x="22" y="202" width="216" height="52" rx="6" fill="#FFFFFF" stroke="#C4B5FD"/>
    <text x="32" y="222" font-size="11" font-weight="700" fill="#5B21B6">🔑 key = 'prints'</text>
    <text x="32" y="240" font-size="10" fill="#6B7280">14 Crescent Hobo Handbag Weaves</text>

    <!-- Item 2: other_products -->
    <rect x="22" y="262" width="216" height="52" rx="6" fill="#FFFFFF" stroke="#C4B5FD"/>
    <text x="32" y="282" font-size="11" font-weight="700" fill="#5B21B6">🔑 key = 'other_products'</text>
    <text x="32" y="300" font-size="10" fill="#6B7280">Totes, Backpacks, Festive Potlis, Slings</text>

    <!-- Item 3: edition_pricing -->
    <rect x="22" y="322" width="216" height="52" rx="6" fill="#FFFFFF" stroke="#C4B5FD"/>
    <text x="32" y="342" font-size="11" font-weight="700" fill="#5B21B6">🔑 key = 'edition_pricing'</text>
    <text x="32" y="360" font-size="10" fill="#6B7280">Luxe (₹2,699), Premium (₹2,299), Basic</text>

    <!-- Item 4: storefront_settings -->
    <rect x="22" y="382" width="216" height="52" rx="6" fill="#FFFFFF" stroke="#C4B5FD"/>
    <text x="32" y="402" font-size="11" font-weight="700" fill="#5B21B6">🔑 key = 'storefront_settings'</text>
    <text x="32" y="420" font-size="10" fill="#6B7280">Hero banners, shipping thresholds, notice</text>

    <!-- Item 5: reels & brand_content -->
    <rect x="22" y="442" width="216" height="52" rx="6" fill="#FFFFFF" stroke="#C4B5FD"/>
    <text x="32" y="462" font-size="11" font-weight="700" fill="#5B21B6">🔑 key = 'reels' / 'content'</text>
    <text x="32" y="480" font-size="10" fill="#6B7280">Video showcase reels &amp; artisan narratives</text>

    <text x="24" y="524" font-size="10.5" font-weight="700" fill="#4338CA">Cloud API Endpoints:</text>
    <text x="24" y="544" font-size="10" font-family="monospace" fill="#312E81">• GET  /api/products</text>
    <text x="24" y="562" font-size="10" font-family="monospace" fill="#312E81">• POST /api/products</text>
    <text x="24" y="580" font-size="10" font-family="monospace" fill="#312E81">• GET  /api/orders</text>
    <text x="24" y="598" font-size="10" font-family="monospace" fill="#312E81">• POST /api/orders</text>
    <text x="24" y="622" font-size="10" font-weight="600" fill="#15803D">✓ Instant Edge Cache Validation</text>
  </g>

  <!-- ========================================== -->
  <!-- RELATIONSHIP CONNECTORS & LABELS          -->
  <!-- ========================================== -->

  <!-- Connector 1: customers (1) -> orders (N) -->
  <path d="M 300 200 L 345 200" fill="none" stroke="#15803D" stroke-width="2.5" marker-end="url(#arrowGreen)"/>
  <circle cx="305" cy="200" r="3.5" fill="#15803D"/>
  <rect x="306" y="178" width="34" height="18" rx="4" fill="#DCFCE7" stroke="#86EFAC"/>
  <text x="323" y="191" font-size="9" font-weight="700" fill="#166534" text-anchor="middle">1 : N</text>

  <!-- Connector 2: orders (1) -> order_items (N) -->
  <path d="M 625 200 L 670 200" fill="none" stroke="#8B1E2B" stroke-width="2.5" marker-end="url(#arrow)"/>
  <circle cx="630" cy="200" r="3.5" fill="#8B1E2B"/>
  <rect x="631" y="178" width="34" height="18" rx="4" fill="#FEE2E2" stroke="#FCA5A5"/>
  <text x="648" y="191" font-size="9" font-weight="700" fill="#991B1B" text-anchor="middle">1 : N</text>

  <!-- Connector 3: catalogue (Ref) -> order_items -->
  <path d="M 980 250 L 945 250" fill="none" stroke="#4F46E5" stroke-width="2" stroke-dasharray="4,4" marker-end="url(#arrowIndigo)"/>
  <rect x="944" y="228" width="38" height="18" rx="4" fill="#EEF2FF" stroke="#C7D2FE"/>
  <text x="963" y="241" font-size="8.5" font-weight="700" fill="#3730A3" text-anchor="middle">SNAP</text>

  <!-- Legend in Footer -->
  <g transform="translate(40, 795)">
    <rect width="1200" height="34" rx="8" fill="#FFFFFF" stroke="#E7E5E4"/>
    <text x="16" y="22" font-size="11" font-weight="700" fill="#44403C">Schema Legend:</text>
    
    <rect x="110" y="9" width="22" height="16" rx="3" fill="#8B1E2B"/>
    <text x="121" y="21" font-size="8.5" font-weight="800" fill="#FFFFFF" text-anchor="middle">PK</text>
    <text x="138" y="22" font-size="11" fill="#44403C">Primary Key</text>

    <rect x="230" y="9" width="22" height="16" rx="3" fill="#15803D"/>
    <text x="241" y="21" font-size="8.5" font-weight="800" fill="#FFFFFF" text-anchor="middle">FK</text>
    <text x="258" y="22" font-size="11" fill="#44403C">Foreign Key Constraint</text>

    <line x1="410" y1="17" x2="440" y2="17" stroke="#8B1E2B" stroke-width="2.5" marker-end="url(#arrow)"/>
    <text x="448" y="22" font-size="11" fill="#44403C">1-to-Many Relational FK (CASCADE)</text>

    <line x1="680" y1="17" x2="710" y2="17" stroke="#4F46E5" stroke-width="2" stroke-dasharray="4,4" marker-end="url(#arrowIndigo)"/>
    <text x="718" y="22" font-size="11" fill="#44403C">Logical Reference &amp; Historical Snapshot</text>

    <text x="1184" y="22" font-size="11" font-weight="600" fill="#78716C" text-anchor="end">SambalKe v7.3</text>
  </g>
</svg>
"""

with open('sambalke/docs/sambalke_erd_diagram.svg', 'w') as f:
    f.write(svg_content)

print("SVG generated successfully at sambalke/docs/sambalke_erd_diagram.svg (size:", len(svg_content), "bytes)")
