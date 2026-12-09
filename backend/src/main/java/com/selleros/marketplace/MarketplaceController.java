package com.selleros.marketplace;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/marketplaces")
public class MarketplaceController {

    private final Map<String, MarketplaceMapper> mappers = new HashMap<>();

    public MarketplaceController() {
        mappers.put("Amazon", new AmazonMapper());
        mappers.put("Shopify", new ShopifyMapper());
        mappers.put("Walmart", new WalmartMapper());
        mappers.put("eBay", new EbayMapper());
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getMarketplaceStatus() {
        List<Map<String, Object>> list = List.of(
                Map.of("id", "Amazon", "name", "Amazon US", "status", "CONNECTED", "syncedProducts", 1250, "lastSync", "10 mins ago"),
                Map.of("id", "Shopify", "name", "Shopify Storefront", "status", "CONNECTED", "syncedProducts", 840, "lastSync", "1 hour ago"),
                Map.of("id", "Walmart", "name", "Walmart Marketplace", "status", "CONNECTED", "syncedProducts", 310, "lastSync", "3 hours ago"),
                Map.of("id", "eBay", "name", "eBay US Motors & Apparel", "status", "DISCONNECTED", "syncedProducts", 0, "lastSync", "Never")
        );
        return ResponseEntity.ok(list);
    }

    @PostMapping("/{marketplaceId}/map")
    public ResponseEntity<Map<String, Object>> mapProductToMarketplace(
            @PathVariable("marketplaceId") String marketplaceId,
            @RequestBody Map<String, Object> canonicalProduct) {

        MarketplaceMapper mapper = mappers.get(marketplaceId);
        if (mapper == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Unsupported marketplace: " + marketplaceId));
        }

        Map<String, Object> mappedSchema = mapper.mapCanonicalToTargetSchema(canonicalProduct);
        boolean isValid = mapper.validateMarketplaceRules(canonicalProduct);

        return ResponseEntity.ok(Map.of(
                "marketplace", mapper.getMarketplaceName(),
                "mappedPayload", mappedSchema,
                "isValid", isValid
        ));
    }

    @GetMapping("/{marketplaceId}/export")
    public ResponseEntity<Map<String, Object>> exportCatalogFeed(@PathVariable("marketplaceId") String marketplaceId) {
        return ResponseEntity.ok(Map.of(
                "marketplace", marketplaceId,
                "exportStatus", "COMPLETED",
                "feedUrl", "https://storage.selleros.ai/feeds/" + marketplaceId.toLowerCase() + "_feed_export.json",
                "productCount", 1250
        ));
    }
}
