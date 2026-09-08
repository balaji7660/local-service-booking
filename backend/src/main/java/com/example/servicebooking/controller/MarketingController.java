package com.example.servicebooking.controller;

import com.example.servicebooking.dto.ApiResponse;
import com.example.servicebooking.entity.Coupon;
import com.example.servicebooking.entity.MarketingCampaign;
import com.example.servicebooking.repository.CouponRepository;
import com.example.servicebooking.repository.CustomerProfileRepository;
import com.example.servicebooking.repository.MarketingCampaignRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/marketing")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'MARKETING_MANAGER')")
public class MarketingController {

    private final MarketingCampaignRepository campaignRepository;
    private final CouponRepository couponRepository;
    private final CustomerProfileRepository customerRepository;

    @GetMapping("/campaigns")
    public ResponseEntity<ApiResponse<List<MarketingCampaign>>> getCampaigns() {
        return ResponseEntity.ok(ApiResponse.success(campaignRepository.findAll()));
    }

    @PostMapping("/campaigns")
    public ResponseEntity<ApiResponse<MarketingCampaign>> createCampaign(@RequestBody MarketingCampaign campaign) {
        if (campaign.getStatus() == null) campaign.setStatus("RUNNING");
        if (campaign.getRevenueGenerated() == null) campaign.setRevenueGenerated(BigDecimal.ZERO);
        if (campaign.getDiscountCost() == null) campaign.setDiscountCost(BigDecimal.ZERO);
        return ResponseEntity.ok(ApiResponse.success("Campaign created", campaignRepository.save(campaign)));
    }

    @PatchMapping("/campaigns/{id}/toggle")
    public ResponseEntity<ApiResponse<MarketingCampaign>> toggleCampaign(@PathVariable Long id) {
        MarketingCampaign c = campaignRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Campaign not found: " + id));
        c.setStatus("RUNNING".equalsIgnoreCase(c.getStatus()) ? "PAUSED" : "RUNNING");
        return ResponseEntity.ok(ApiResponse.success("Campaign status updated", campaignRepository.save(c)));
    }

    @GetMapping("/coupons")
    public ResponseEntity<ApiResponse<List<Coupon>>> getCoupons() {
        return ResponseEntity.ok(ApiResponse.success(couponRepository.findAll()));
    }

    @PostMapping("/coupons")
    public ResponseEntity<ApiResponse<Coupon>> createCoupon(@RequestBody Coupon coupon) {
        if (coupon.getActive() == null) coupon.setActive(true);
        if (coupon.getUsageCount() == null) coupon.setUsageCount(0);
        if (coupon.getMaxUsage() == null) coupon.setMaxUsage(2000);
        if (coupon.getExpiryDate() == null) coupon.setExpiryDate(LocalDate.now().plusMonths(3));
        return ResponseEntity.ok(ApiResponse.success("Coupon created", couponRepository.save(coupon)));
    }

    @GetMapping("/segments")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getCustomerSegments() {
        long totalCustomers = customerRepository.count();
        long vipCount = Math.max(1, (long) (totalCustomers * 0.25));
        long newCount = Math.max(1, (long) (totalCustomers * 0.35));
        long dormantCount = Math.max(1, (long) (totalCustomers * 0.40));

        List<Map<String, Object>> segments = new ArrayList<>();
        segments.add(Map.of(
                "name", "High-Frequency VIP Customers",
                "size", vipCount + " Users",
                "avgLTV", "₹8,400",
                "strategy", "Priority VIP dispatch & Loyalty Coins Cashback"
        ));
        segments.add(Map.of(
                "name", "New Registrations (Last 7 Days)",
                "size", newCount + " Users",
                "avgLTV", "₹650",
                "strategy", "WELCOME20 nudge SMS + Onboarding discount"
        ));
        segments.add(Map.of(
                "name", "Inactive / Dormant (60+ Days)",
                "size", dormantCount + " Users",
                "avgLTV", "₹1,200",
                "strategy", "Win-back ₹150 OFF reactivation voucher"
        ));
        segments.add(Map.of(
                "name", "AC & Appliance Regulars",
                "size", Math.max(1, (long)(totalCustomers * 0.30)) + " Users",
                "avgLTV", "₹4,500",
                "strategy", "Seasonal AMC & Filter checkup reminders"
        ));

        return ResponseEntity.ok(ApiResponse.success(segments));
    }
}
