package com.selleros.marketplace;

import java.util.Map;

public interface MarketplaceMapper {
    String getMarketplaceName();
    Map<String, Object> mapCanonicalToTargetSchema(Map<String, Object> canonicalProduct);
    boolean validateMarketplaceRules(Map<String, Object> canonicalProduct);
}
