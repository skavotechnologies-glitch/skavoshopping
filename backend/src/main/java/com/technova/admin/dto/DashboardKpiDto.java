package com.technova.admin.dto;

import com.technova.order.dto.OrderDto;
import com.technova.product.dto.ProductDto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class DashboardKpiDto {
    private BigDecimal totalRevenue = BigDecimal.ZERO;
    private long totalOrders;
    private long totalCustomers;
    private long totalProducts;
    private long pendingOrders;
    private long completedOrders;
    private long cancelledOrders;
    private long lowStockProducts;

    private List<DailyRevenueDto> dailyRevenue;
    private Map<String, Long> ordersByStatus;
    private List<CategoryRevenueDto> categoryRevenue;
    private List<TopProductDto> topSellingProducts;
    private List<OrderDto> recentOrders;
    private List<ProductDto> lowStockAlerts;

    public DashboardKpiDto() {}

    public static class DailyRevenueDto {
        private String date;
        private BigDecimal revenue;
        private int orders;

        public DailyRevenueDto() {}

        public DailyRevenueDto(String date, BigDecimal revenue, int orders) {
            this.date = date;
            this.revenue = revenue;
            this.orders = orders;
        }

        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public BigDecimal getRevenue() { return revenue; }
        public void setRevenue(BigDecimal revenue) { this.revenue = revenue; }
        public int getOrders() { return orders; }
        public void setOrders(int orders) { this.orders = orders; }
    }

    public static class CategoryRevenueDto {
        private String category;
        private BigDecimal revenue;
        private int count;

        public CategoryRevenueDto() {}

        public CategoryRevenueDto(String category, BigDecimal revenue, int count) {
            this.category = category;
            this.revenue = revenue;
            this.count = count;
        }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public BigDecimal getRevenue() { return revenue; }
        public void setRevenue(BigDecimal revenue) { this.revenue = revenue; }
        public int getCount() { return count; }
        public void setCount(int count) { this.count = count; }
    }

    public static class TopProductDto {
        private String productName;
        private int unitsSold;
        private BigDecimal revenue;

        public TopProductDto() {}

        public TopProductDto(String productName, int unitsSold, BigDecimal revenue) {
            this.productName = productName;
            this.unitsSold = unitsSold;
            this.revenue = revenue;
        }

        public String getProductName() { return productName; }
        public void setProductName(String productName) { this.productName = productName; }
        public int getUnitsSold() { return unitsSold; }
        public void setUnitsSold(int unitsSold) { this.unitsSold = unitsSold; }
        public BigDecimal getRevenue() { return revenue; }
        public void setRevenue(BigDecimal revenue) { this.revenue = revenue; }
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public long getTotalOrders() {
        return totalOrders;
    }

    public void setTotalOrders(long totalOrders) {
        this.totalOrders = totalOrders;
    }

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public long getTotalProducts() {
        return totalProducts;
    }

    public void setTotalProducts(long totalProducts) {
        this.totalProducts = totalProducts;
    }

    public long getPendingOrders() {
        return pendingOrders;
    }

    public void setPendingOrders(long pendingOrders) {
        this.pendingOrders = pendingOrders;
    }

    public long getCompletedOrders() {
        return completedOrders;
    }

    public void setCompletedOrders(long completedOrders) {
        this.completedOrders = completedOrders;
    }

    public long getCancelledOrders() {
        return cancelledOrders;
    }

    public void setCancelledOrders(long cancelledOrders) {
        this.cancelledOrders = cancelledOrders;
    }

    public long getLowStockProducts() {
        return lowStockProducts;
    }

    public void setLowStockProducts(long lowStockProducts) {
        this.lowStockProducts = lowStockProducts;
    }

    public List<DailyRevenueDto> getDailyRevenue() {
        return dailyRevenue;
    }

    public void setDailyRevenue(List<DailyRevenueDto> dailyRevenue) {
        this.dailyRevenue = dailyRevenue;
    }

    public Map<String, Long> getOrdersByStatus() {
        return ordersByStatus;
    }

    public void setOrdersByStatus(Map<String, Long> ordersByStatus) {
        this.ordersByStatus = ordersByStatus;
    }

    public List<CategoryRevenueDto> getCategoryRevenue() {
        return categoryRevenue;
    }

    public void setCategoryRevenue(List<CategoryRevenueDto> categoryRevenue) {
        this.categoryRevenue = categoryRevenue;
    }

    public List<TopProductDto> getTopSellingProducts() {
        return topSellingProducts;
    }

    public void setTopSellingProducts(List<TopProductDto> topSellingProducts) {
        this.topSellingProducts = topSellingProducts;
    }

    public List<OrderDto> getRecentOrders() {
        return recentOrders;
    }

    public void setRecentOrders(List<OrderDto> recentOrders) {
        this.recentOrders = recentOrders;
    }

    public List<ProductDto> getLowStockAlerts() {
        return lowStockAlerts;
    }

    public void setLowStockAlerts(List<ProductDto> lowStockAlerts) {
        this.lowStockAlerts = lowStockAlerts;
    }
}

