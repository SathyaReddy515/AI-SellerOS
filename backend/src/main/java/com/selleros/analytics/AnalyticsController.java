package com.selleros.analytics;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/analytics")
public class AnalyticsController {

    @GetMapping("/dashboard")
    public Map<String, Object> getDashboardMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalProducts", 3421);
        metrics.put("readyProducts", 2985);
        metrics.put("needsReviewProducts", 218);
        metrics.put("blockedProducts", 218);
        metrics.put("publishedProducts", 2650);
        metrics.put("automationRate", 91.4);
        metrics.put("humanInterventionRate", 8.6);
        metrics.put("avgProcessingTimeSec", 4.2);
        metrics.put("estimatedHoursSaved", 480.0);
        return metrics;
    }
}
