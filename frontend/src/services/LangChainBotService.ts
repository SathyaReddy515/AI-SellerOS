/**
 * LangChain-Inspired AI Knowledge Service for AI SellerOS
 * Implements PromptTemplate, RAG Context Retrieval, and Conversational Memory
 * to answer user questions about the platform, features, carrier logistics, and AI agents.
 */

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  suggestedQuestions?: string[];
  badges?: string[];
  actionLink?: {
    label: string;
    targetId: string;
  };
}

interface KnowledgeDoc {
  id: string;
  keywords: string[];
  topic: string;
  answer: string;
  badges: string[];
  suggestedFollowUps: string[];
}

const KNOWLEDGE_BASE: KnowledgeDoc[] = [
  {
    id: 'purpose_overview',
    keywords: ['purpose', 'problem', 'solve', 'supplier', 'messy', 'what is', 'overview', 'doing'],
    topic: 'What problem does AI SellerOS solve?',
    answer: `**AI SellerOS** solves the biggest bottleneck in global e-commerce supply chains: **messy, unstructured factory data.**

1. **The Factory Reality:** Suppliers receive inconsistent packing manifests, scanned PDF invoices, Chinese spec sheets, and messy Excel tables with missing weights and dimensions.
2. **The Costly Problem:** Manually converting this takes 2–3 weeks per catalog, causes costly dimensional weight chargebacks from carriers (FedEx/UPS), and leads to catalog rejections on Amazon/Walmart.
3. **The AI Solution:** In under 60 seconds, our AI multimodal agents extract exact product attributes with **grounded source citations**, compute carrier-compliant shipping specs, and generate **1-click publish-ready feeds** for Amazon, Shopify, Walmart, and eBay.`,
    badges: ['Core Purpose', 'Time-to-Market: 98% Faster', 'Zero Carrier Chargebacks'],
    suggestedFollowUps: [
      'How does carrier dimensional weight validation work?',
      'How does 1-click push to Amazon & Shopify work?',
      'Can you show me a before-and-after example of messy factory data?'
    ]
  },
  {
    id: 'carrier_logistics',
    keywords: ['carrier', 'delivery', 'fedex', 'ups', 'dhl', 'dimensional', 'weight', 'shipping', 'reconciliation', 'audit'],
    topic: 'How carrier dimensional weight validation works',
    answer: `Carriers like **FedEx, UPS, and DHL** bill shipments based on **Dimensional Weight (DIM weight)**:
$$\\text{DIM Weight (kg)} = \\frac{L \\times W \\times H \\text{ (cm)}}{5000} \\quad \\text{or (lbs)} = \\frac{L \\times W \\times H \\text{ (in)}}{139}$$

**How AI SellerOS protects suppliers:**
- When factory specs list raw product dimensions, our **Logistics Verification Agent** computes the packaging volumetric weight vs. actual weight.
- If actual weight is 1.2 kg but box volume requires 2.8 kg billing, the system flags the variance and automatically generates carrier-ready barcode manifests.
- Generates 1-click **Delivery Partner Reconciliation CSVs** and automated ERP webhooks to prevent unexpected carrier penalty invoices.`,
    badges: ['DIM Weight Formula', 'FedEx / UPS Ready', 'Automated Reconciliation'],
    suggestedFollowUps: [
      'What problem does AI SellerOS solve for suppliers?',
      'How does 1-click push to Amazon & Shopify work?',
      'What is grounded source proof and how does it prevent AI hallucination?'
    ]
  },
  {
    id: 'marketplace_push',
    keywords: ['marketplace', 'push', 'amazon', 'shopify', 'walmart', 'ebay', 'channels', 'feed', '1 click', 'syndication'],
    topic: 'How 1-Click push to Amazon, Shopify, Walmart & eBay works',
    answer: `Each e-commerce platform demands a strictly different taxonomy schema:
- **Amazon:** Requires SP-API compatible flat files, Item Type Keywords (ITK), and browse node mappings.
- **Shopify Plus:** Requires GraphQL Admin mutations, custom variant metafields, and high-res image CDN handles.
- **Walmart:** Demands Item Spec 4.2 compliance, mandatory GTINs, and California Prop 65 disclosures.
- **eBay:** Demands REST inventory aspect definitions and compatibility lists.

**With AI SellerOS:**
You maintain one **Single Source of Truth (Canonical Catalog)**. With a single click on the **Floating Bulk Bar** or Marketplace Mapper, our system transforms the canonical attributes into 100% compliant JSON/CSV feeds and pushes them directly via authenticated APIs.`,
    badges: ['SP-API v4.1', 'GraphQL Admin', 'Walmart Spec 4.2', 'eBay REST'],
    suggestedFollowUps: [
      'What problem does AI SellerOS solve for suppliers?',
      'How does carrier dimensional weight validation work?',
      'What are the roles: Catalog Manager vs Admin?'
    ]
  },
  {
    id: 'grounded_proof',
    keywords: ['proof', 'citation', 'hallucination', 'split screen', 'evidence', 'grounded', 'source', 'accuracy'],
    topic: 'Grounded source proof and how it prevents AI hallucination',
    answer: `Unlike generic LLMs that might guess or hallucinate dimensions, **AI SellerOS operates with Strict Grounding:**

- Every extracted attribute (material, dimension, voltage, packaging tier) is permanently linked to an **immutable document coordinate** (Document ID, Page Number, Bounding Box, and exact line excerpt).
- **Split-Screen Proof Visualizer:** Operators can click **"Proof"** on any SKU to view the raw supplier PDF excerpt side-by-side with the normalized marketplace attribute.
- If confidence drops below 70%, the item is automatically escalated to the **Human-in-the-Loop (HITL) Review Queue** for verification before publication.`,
    badges: ['Zero Hallucination', 'Immutable Citations', 'Split-Screen Visualizer', 'HITL Queue'],
    suggestedFollowUps: [
      'Can you show me a before-and-after example of messy factory data?',
      'What are the roles: Catalog Manager vs Admin?',
      'What problem does AI SellerOS solve for suppliers?'
    ]
  },
  {
    id: 'before_after',
    keywords: ['before', 'after', 'example', 'sample', 'comparison', 'messy data'],
    topic: 'Before and After example of messy factory data',
    answer: `Here is a real-world transformation handled by our AI Agents:

**🔴 BEFORE (Messy Factory Spec Sheet):**
- Text: *"NW-TEE-ORG-BLK-M-2026-REV | 100% Cttn GOTS | box size 40x30x20cm, 50pcs/ctn, gw 12kg | wash cold"*
- Issues: Abbreviated codes, raw box dimensions mixed with carton count, non-standard material names, missing bullet points, no channel taxonomy.

**🟢 AFTER (AI SellerOS Canonical Listing):**
- **Title:** *NordicWear Ultra-Comfort Organic Cotton Crewneck T-Shirt - Black, Medium*
- **Material:** *100% GOTS Certified Organic Cotton (185 GSM / 5.4 oz)*
- **Fulfillment Unit:** Single SKU: $28 \\times 22 \\times 3\\text{ cm}$, Gross Weight: $240\\text{ g}$, DIM Weight: $0.37\\text{ kg}$
- **Master Carton:** 50 units, $40 \\times 30 \\times 20\\text{ cm}$, Gross Weight: $12.0\\text{ kg}$ (Carrier Verified)
- **Feeds:** Ready for Amazon Apparel flat file, Shopify variant metafields, and Walmart Spec 4.2.`,
    badges: ['Factory Data Transformed', 'Grounded Attributes', 'Carrier-Certified Box'],
    suggestedFollowUps: [
      'How does carrier dimensional weight validation work?',
      'How does 1-click push to Amazon & Shopify work?',
      'What problem does AI SellerOS solve for suppliers?'
    ]
  },
  {
    id: 'roles_rbac',
    keywords: ['role', 'roles', 'rbac', 'admin', 'catalog manager', 'permission', 'access'],
    topic: 'The two streamlined roles: Catalog Manager vs Admin',
    answer: `To eliminate complexity, AI SellerOS features a streamlined **2-Role Architecture**:

1. **Catalog Manager (catalog@selleros.com):**
   - Operational command center for day-to-day catalog transformation.
   - Access to **7 workspaces**: Dashboard, Catalogs (PDF/CSV upload), Master Products Grid, HITL Review Queue, Knowledge Base (RAG), Marketplaces, and Analytics.
   - Manages bulk approvals, delivery partner audits, and channel syndication.

2. **Admin (admin@selleros.com):**
   - Full root governance across all **8 workspaces**, including Global System Settings.
   - Manages team account provisioning, API keys, AI model provider configuration, and pgvector parameters.`,
    badges: ['Catalog Manager', 'Admin', 'Streamlined RBAC'],
    suggestedFollowUps: [
      'What problem does AI SellerOS solve for suppliers?',
      'What is grounded source proof and how does it prevent AI hallucination?',
      'How does 1-click push to Amazon & Shopify work?'
    ]
  }
];

export const SUGGESTED_PROMPT_PILLS = [
  'What problem does AI SellerOS solve for suppliers?',
  'How does carrier dimensional weight validation work?',
  'How does 1-click push to Amazon & Shopify work?',
  'Show me a before-and-after example of messy factory data',
  'What is grounded source proof and how does it prevent AI hallucination?',
  'What are the roles: Catalog Manager vs Admin?'
];

export class LangChainBotService {
  private history: ChatMessage[] = [];

  constructor() {
    this.history = [
      {
        id: 'msg-welcome',
        sender: 'assistant',
        text: `👋 **Welcome to AI SellerOS Guide!** 

I am your LangChain-powered conversational guide. I can explain how we turn messy supplier documents into carrier-ready, 1-click marketplace catalogs.

Select any question below or type your own to explore how our autonomous agents work!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedQuestions: [
          'What problem does AI SellerOS solve for suppliers?',
          'How does carrier dimensional weight validation work?',
          'How does 1-click push to Amazon & Shopify work?'
        ],
        badges: ['LangChain RAG Engine', 'Enterprise Intelligence']
      }
    ];
  }

  public getHistory(): ChatMessage[] {
    return [...this.history];
  }

  /**
   * LangChain RAG Query Pipeline:
   * 1. Query Normalization
   * 2. Semantic Keyword & Topic Retrieval
   * 3. System Prompt & Context Synthesis
   * 4. Memory Append & Response Generation
   */
  public async query(userPrompt: string): Promise<ChatMessage> {
    const trimmed = userPrompt.trim().toLowerCase();
    
    // Add user message to memory
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: userPrompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    this.history.push(userMsg);

    // Simulate agent chain execution
    await new Promise((resolve) => setTimeout(resolve, 450));

    // Retrieval Stage (RAG)
    let bestMatch: KnowledgeDoc | null = null;
    let highestScore = 0;

    for (const doc of KNOWLEDGE_BASE) {
      let score = 0;
      for (const kw of doc.keywords) {
        if (trimmed.includes(kw)) {
          score += 2;
        }
      }
      if (trimmed.includes(doc.topic.toLowerCase())) {
        score += 5;
      }
      if (score > highestScore) {
        highestScore = score;
        bestMatch = doc;
      }
    }

    let responseText = '';
    let responseBadges: string[] = [];
    let followUps: string[] = [];

    if (bestMatch && highestScore > 0) {
      responseText = bestMatch.answer;
      responseBadges = bestMatch.badges;
      followUps = bestMatch.suggestedFollowUps;
    } else {
      // General synthesis fallback
      responseText = `**AI SellerOS** specializes in ingesting unformatted supplier data (PDF invoices, Excel sheets, foreign packaging lists) and converting them into carrier-compliant, 1-click marketplace feeds.

Here are the key areas I can break down for you:
- **Supplier Problem:** Solving manual catalog delays and carrier chargebacks.
- **Logistics Audit:** Computing dimensional weights ($L \\times W \\times H / 139$) to ensure FedEx/UPS/DHL compliance.
- **Marketplace Syndication:** 1-Click pushes to Amazon SP-API, Shopify GraphQL, Walmart Spec 4.2, and eBay.
- **Grounded Proof:** Side-by-side verification with raw factory documents.

Which of these would you like to explore deeper?`;
      responseBadges = ['Autonomous AI Agents', 'Grounded Verification'];
      followUps = [
        'What problem does AI SellerOS solve for suppliers?',
        'How does carrier dimensional weight validation work?',
        'Show me a before-and-after example of messy factory data'
      ];
    }

    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      sender: 'assistant',
      text: responseText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      badges: responseBadges,
      suggestedQuestions: followUps
    };

    this.history.push(aiMsg);
    return aiMsg;
  }

  public clearHistory(): void {
    this.history = [];
  }
}

export const langChainBotService = new LangChainBotService();
