package com.technova.config;

import com.technova.admin.entity.StoreSetting;
import com.technova.admin.repository.StoreSettingRepository;
import com.technova.banner.entity.Banner;
import com.technova.banner.repository.BannerRepository;
import com.technova.brand.entity.Brand;
import com.technova.brand.repository.BrandRepository;
import com.technova.category.entity.Category;
import com.technova.category.repository.CategoryRepository;
import com.technova.coupon.entity.Coupon;
import com.technova.coupon.entity.CouponType;
import com.technova.coupon.repository.CouponRepository;
import com.technova.product.entity.Product;
import com.technova.product.entity.ProductImage;
import com.technova.product.entity.ProductSpecification;
import com.technova.product.entity.ProductVariant;
import com.technova.product.repository.ProductRepository;
import com.technova.review.entity.Review;
import com.technova.review.entity.ReviewStatus;
import com.technova.review.repository.ReviewRepository;
import com.technova.user.entity.Role;
import com.technova.user.entity.RoleName;
import com.technova.user.entity.User;
import com.technova.user.repository.RoleRepository;
import com.technova.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

@Component
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final BannerRepository bannerRepository;
    private final StoreSettingRepository storeSettingRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            RoleRepository roleRepository,
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            ProductRepository productRepository,
            CouponRepository couponRepository,
            BannerRepository bannerRepository,
            StoreSettingRepository storeSettingRepository,
            ReviewRepository reviewRepository,
            PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.productRepository = productRepository;
        this.couponRepository = couponRepository;
        this.bannerRepository = bannerRepository;
        this.storeSettingRepository = storeSettingRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        log.info("Checking database seed integrity for TECHNOVA ATELIER (Men's Wear)...");

        // 1. Roles
        Role customerRole = roleRepository.findByName(RoleName.ROLE_CUSTOMER)
                .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_CUSTOMER, "Customer role")));
        Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
                .orElseGet(() -> roleRepository.save(new Role(RoleName.ROLE_ADMIN, "Admin role")));

        // 2. Users
        if (!userRepository.existsByEmail("admin@technova.com")) {
            User admin = new User(
                    "Technova",
                    "Admin",
                    "admin@technova.com",
                    "+91 9876543210",
                    passwordEncoder.encode("Admin@2026!")
            );
            Set<Role> roles = new HashSet<>();
            roles.add(customerRole);
            roles.add(adminRole);
            admin.setRoles(roles);
            userRepository.save(admin);
            log.info("Seeded Admin user: admin@technova.com (password: Admin@2026!)");
        }

        if (!userRepository.existsByEmail("customer@technova.com")) {
            User customer = new User(
                    "Palani",
                    "Kathirvel",
                    "customer@technova.com",
                    "+91 9876501234",
                    passwordEncoder.encode("password123")
            );
            customer.setRoles(Collections.singleton(customerRole));
            userRepository.save(customer);
            log.info("Seeded Demo Customer: customer@technova.com (password: password123)");
        }

        // Check if catalog needs transition to Men's Wear
        boolean needsMenswearSeed = categoryRepository.findBySlug("shirts-polos").isEmpty();
        if (needsMenswearSeed) {
            log.info("Transitioning catalog to Men's Wear Sartorial Atelier Collection...");
            productRepository.deleteAll();
            categoryRepository.deleteAll();
            brandRepository.deleteAll();
            bannerRepository.deleteAll();

            // 3. Men's Wear Categories (10 categories)
            String[][] cats = {
                    {"Shirts & Polos", "shirts-polos", "Pure French linen, tailored Oxford button-downs, and mercerized knit polos", "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80", "Shirt"},
                    {"Suits & Blazers", "suits-blazers", "Italian wool tailored blazers, formal tuxedos, and unstructured casual jackets", "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80", "Crown"},
                    {"T-Shirts & Oversized", "t-shirts", "Heavyweight 280GSM organic Supima cotton tees and relaxed vintage silhouettes", "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&q=80", "Shirt"},
                    {"Trousers & Chinos", "trousers-chinos", "Pleated dress trousers, 4-way stretch smart chinos, and relaxed linen pants", "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80", "Scissors"},
                    {"Jackets & Outerwear", "outerwear", "Suede bombers, leather biker jackets, tailored wool overcoats, and truckers", "https://images.unsplash.com/photo-1495105787522-5334e3ffa0ef?w=800&q=80", "Layers"},
                    {"Sweaters & Knitwear", "knitwear", "100% Australian Merino wool crewnecks, cashmere blends, and cable knits", "https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?w=800&q=80", "Sparkles"},
                    {"Footwear & Boots", "footwear", "Handcrafted Italian leather penny loafers, Chelsea boots, and clean sneakers", "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80", "Footprints"},
                    {"Denim & Jeans", "denim", "Japanese selvedge denim, tapered raw cuts, and comfortable stretch jeans", "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&q=80", "Layers"},
                    {"Loungewear & Hoodies", "loungewear", "450GSM French terry luxury hoodies and tailored waffle lounge sets", "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80", "Shirt"},
                    {"Leather & Accessories", "accessories", "Full-grain reversible belts, chronographs, polarized sunglasses, and ties", "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80", "Watch"}
            };
            for (String[] c : cats) {
                categoryRepository.save(new Category(c[0], c[1], c[2], c[3], c[4]));
            }
            log.info("Seeded 10 Men's Wear categories.");

            // 4. Luxury Menswear Brands (10 brands)
            String[][] brands = {
                    {"Massimo Dutti", "massimo-dutti", "Contemporary European elegance, fine wool tailoring, and luxury essentials.", "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&q=80"},
                    {"Ralph Lauren", "ralph-lauren", "Iconic American heritage style, signature Oxford shirts, and tailored classics.", "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=200&q=80"},
                    {"Hugo Boss", "hugo-boss", "Precision German sartorial tailoring and sharp, modern executive silhouettes.", "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200&q=80"},
                    {"Zara Man", "zara-man", "Runway-inspired contemporary menswear, relaxed tailoring, and urban staples.", "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=200&q=80"},
                    {"Armani Exchange", "armani-exchange", "High-fashion Italian street luxury and refined modern casual apparel.", "https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=200&q=80"},
                    {"Tommy Hilfiger", "tommy-hilfiger", "Classic American cool prep wear with modern casual attitude.", "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&q=80"},
                    {"Calvin Klein", "calvin-klein", "Sleek, minimalist design aesthetics and premium everyday essentials.", "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=200&q=80"},
                    {"Raymond Luxury", "raymond", "The finest custom suiting fabrics and bespoke gentlemen's attire.", "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=200&q=80"},
                    {"Levi's Premium", "levis-premium", "Authentic American heritage craftsmanship in raw and selvedge denim.", "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=200&q=80"},
                    {"Allen Solly", "allen-solly", "Smart-casual workwear, textured polo shirts, and vibrant tailored chinos.", "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80"}
            };
            for (String[] b : brands) {
                brandRepository.save(new Brand(b[0], b[1], b[2], b[3]));
            }
            log.info("Seeded 10 Menswear brands.");

            // 5. Products
            Category suitsCat = categoryRepository.findBySlug("suits-blazers").orElse(null);
            Category shirtsCat = categoryRepository.findBySlug("shirts-polos").orElse(null);
            Category teesCat = categoryRepository.findBySlug("t-shirts").orElse(null);
            Category trousersCat = categoryRepository.findBySlug("trousers-chinos").orElse(null);
            Category jacketsCat = categoryRepository.findBySlug("outerwear").orElse(null);
            Category shoesCat = categoryRepository.findBySlug("footwear").orElse(null);
            Category denimCat = categoryRepository.findBySlug("denim").orElse(null);
            Category knitwearCat = categoryRepository.findBySlug("knitwear").orElse(null);

            Brand hugo = brandRepository.findBySlug("hugo-boss").orElse(null);
            Brand massimo = brandRepository.findBySlug("massimo-dutti").orElse(null);
            Brand zara = brandRepository.findBySlug("zara-man").orElse(null);
            Brand ralph = brandRepository.findBySlug("ralph-lauren").orElse(null);
            Brand armani = brandRepository.findBySlug("armani-exchange").orElse(null);
            Brand levis = brandRepository.findBySlug("levis-premium").orElse(null);

            // Product 1: Italian Tailored Wool Blazer
            if (suitsCat != null && hugo != null) {
                Product p1 = new Product();
                p1.setName("Italian Tailored Slim-Fit Wool Blazer - Charcoal");
                p1.setSlug("italian-tailored-slim-fit-wool-blazer-charcoal");
                p1.setSku("ATEL-BLZ-CHAR-01");
                p1.setCategory(suitsCat);
                p1.setBrand(hugo);
                p1.setShortDescription("Super 120s Italian virgin wool with half-canvas construction and notch lapels.");
                p1.setDescription("Precision-tailored in Super 120s Italian wool. Features breathable cupro lining, functional surgeon cuffs, and a modern slim-fit silhouette suited for boardroom and evening galas.");
                p1.setOriginalPrice(new BigDecimal("19999.00"));
                p1.setSellingPrice(new BigDecimal("14999.00"));
                p1.setDiscountPercentage(25);
                p1.setStockQuantity(35);
                p1.setActive(true);
                p1.setFeatured(true);
                p1.setBestSeller(true);
                p1.setNewArrival(true);
                p1.setAverageRating(new BigDecimal("4.95"));
                p1.setTotalReviews(84);
                p1.setWarrantyInfo("Complimentary Doorstep Alterations Guaranteed");
                p1.setReturnPolicy("7-Day Try at Home & Easy Exchanges");

                p1.getImages().add(new ProductImage(p1, "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80", "Front view blazer", 0, true));
                p1.getImages().add(new ProductImage(p1, "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&q=80", "Lapel detail", 1, false));

                p1.getSpecifications().add(new ProductSpecification(p1, "Fabric", "100% Super 120s Italian Virgin Wool", 0));
                p1.getSpecifications().add(new ProductSpecification(p1, "Lining", "Breathable Bemberg Cupro Silk", 1));
                p1.getSpecifications().add(new ProductSpecification(p1, "Fit", "Contemporary Tailored Slim Fit", 2));
                p1.getSpecifications().add(new ProductSpecification(p1, "Care", "Professional Dry Clean Only", 3));

                p1.getVariants().add(new ProductVariant(p1, "ATEL-BLZ-CHAR-38", "Charcoal", null, "38R (S)", BigDecimal.ZERO, 8));
                p1.getVariants().add(new ProductVariant(p1, "ATEL-BLZ-CHAR-40", "Charcoal", null, "40R (M)", BigDecimal.ZERO, 15));
                p1.getVariants().add(new ProductVariant(p1, "ATEL-BLZ-CHAR-42", "Charcoal", null, "42R (L)", BigDecimal.ZERO, 8));
                p1.getVariants().add(new ProductVariant(p1, "ATEL-BLZ-CHAR-44", "Charcoal", null, "44R (XL)", BigDecimal.ZERO, 4));

                productRepository.save(p1);
            }

            // Product 2: Pure French Linen Shirt
            if (shirtsCat != null && massimo != null) {
                Product p2 = new Product();
                p2.setName("Pure French Linen Casual Shirt - Sky Blue");
                p2.setSlug("pure-french-linen-casual-shirt-sky-blue");
                p2.setSku("ATEL-SHR-LIN-BLU");
                p2.setCategory(shirtsCat);
                p2.setBrand(massimo);
                p2.setShortDescription("100% Normandy-harvested flax linen, pre-washed for effortless drape.");
                p2.setDescription("Crafted from pure Normandy flax linen with genuine mother-of-pearl buttons. Enzyme-washed to deliver a remarkably soft texture that breathes effortlessly in warm weather.");
                p2.setOriginalPrice(new BigDecimal("4999.00"));
                p2.setSellingPrice(new BigDecimal("3499.00"));
                p2.setDiscountPercentage(30);
                p2.setStockQuantity(60);
                p2.setActive(true);
                p2.setFeatured(true);
                p2.setBestSeller(true);
                p2.setNewArrival(true);
                p2.setAverageRating(new BigDecimal("4.88"));
                p2.setTotalReviews(142);
                p2.setWarrantyInfo("Pre-shrunk Fabric Guarantee");
                p2.setReturnPolicy("7-Day Try at Home & Easy Exchanges");

                p2.getImages().add(new ProductImage(p2, "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80", "Linen Shirt Front", 0, true));
                p2.getSpecifications().add(new ProductSpecification(p2, "Material", "100% Normandy French Flax Linen", 0));
                p2.getSpecifications().add(new ProductSpecification(p2, "Collar", "Modern Semi-Spread French Collar", 1));
                p2.getSpecifications().add(new ProductSpecification(p2, "Buttons", "Genuine Natural Trocas Shell", 2));

                p2.getVariants().add(new ProductVariant(p2, "ATEL-SHR-LIN-S", "Sky Blue", null, "S", BigDecimal.ZERO, 15));
                p2.getVariants().add(new ProductVariant(p2, "ATEL-SHR-LIN-M", "Sky Blue", null, "M", BigDecimal.ZERO, 25));
                p2.getVariants().add(new ProductVariant(p2, "ATEL-SHR-LIN-L", "Sky Blue", null, "L", BigDecimal.ZERO, 15));
                p2.getVariants().add(new ProductVariant(p2, "ATEL-SHR-LIN-XL", "Sky Blue", null, "XL", BigDecimal.ZERO, 5));

                productRepository.save(p2);
            }

            // Product 3: Heavyweight Supima Oversized Tee
            if (teesCat != null && zara != null) {
                Product p3 = new Product();
                p3.setName("Heavyweight 280GSM Supima Oversized Tee - Washed Black");
                p3.setSlug("heavyweight-280gsm-supima-oversized-tee-black");
                p3.setSku("ATEL-TEE-SUP-BLK");
                p3.setCategory(teesCat);
                p3.setBrand(zara);
                p3.setShortDescription("Ultra-dense 280GSM combed cotton with dropped shoulders and ribbed neck.");
                p3.setDescription("Engineered for the discerning minimalist. Built with double-knit 280GSM Supima long-staple cotton, reinforced coverstitch hems, and a non-sagging bound ribbed collar.");
                p3.setOriginalPrice(new BigDecimal("2499.00"));
                p3.setSellingPrice(new BigDecimal("1899.00"));
                p3.setDiscountPercentage(24);
                p3.setStockQuantity(90);
                p3.setActive(true);
                p3.setFeatured(true);
                p3.setBestSeller(true);
                p3.setNewArrival(false);
                p3.setAverageRating(new BigDecimal("4.90"));
                p3.setTotalReviews(230);
                p3.setWarrantyInfo("Anti-Fading & Anti-Shrink Warranty");
                p3.setReturnPolicy("7-Day Try at Home & Easy Exchanges");

                p3.getImages().add(new ProductImage(p3, "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&q=80", "Oversized Tee Black", 0, true));
                p3.getSpecifications().add(new ProductSpecification(p3, "Weight", "280 GSM Heavyweight Jersey", 0));
                p3.getSpecifications().add(new ProductSpecification(p3, "Cotton", "100% Combed Supima Cotton", 1));
                p3.getSpecifications().add(new ProductSpecification(p3, "Fit", "Relaxed Boxy Oversized Cut", 2));

                p3.getVariants().add(new ProductVariant(p3, "ATEL-TEE-S", "Washed Black", null, "S", BigDecimal.ZERO, 20));
                p3.getVariants().add(new ProductVariant(p3, "ATEL-TEE-M", "Washed Black", null, "M", BigDecimal.ZERO, 35));
                p3.getVariants().add(new ProductVariant(p3, "ATEL-TEE-L", "Washed Black", null, "L", BigDecimal.ZERO, 25));
                p3.getVariants().add(new ProductVariant(p3, "ATEL-TEE-XL", "Washed Black", null, "XL", BigDecimal.ZERO, 10));

                productRepository.save(p3);
            }

            // Product 4: Pleated Straight-Fit Smart Trousers
            if (trousersCat != null && ralph != null) {
                Product p4 = new Product();
                p4.setName("Pleated Straight-Fit Smart Trousers - Olive Taupe");
                p4.setSlug("pleated-straight-fit-smart-trousers-olive");
                p4.setSku("ATEL-TRS-PLEAT-OLV");
                p4.setCategory(trousersCat);
                p4.setBrand(ralph);
                p4.setShortDescription("Tailored double pleats with extended tab waistband and stretch twill.");
                p4.setDescription("The quintessential modern gentleman's trousers. Features inward double pleats, side adjusters for a belt-free clean waist, and premium stretch-infused wool-viscose twill.");
                p4.setOriginalPrice(new BigDecimal("5999.00"));
                p4.setSellingPrice(new BigDecimal("4299.00"));
                p4.setDiscountPercentage(28);
                p4.setStockQuantity(45);
                p4.setActive(true);
                p4.setFeatured(false);
                p4.setBestSeller(true);
                p4.setNewArrival(true);
                p4.setAverageRating(new BigDecimal("4.86"));
                p4.setTotalReviews(76);
                p4.setWarrantyInfo("Complimentary Doorstep Alterations");
                p4.setReturnPolicy("7-Day Try at Home & Easy Exchanges");

                p4.getImages().add(new ProductImage(p4, "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80", "Smart Trousers Olive", 0, true));
                p4.getSpecifications().add(new ProductSpecification(p4, "Fabric", "68% Wool, 29% Viscose, 3% Elastane", 0));
                p4.getSpecifications().add(new ProductSpecification(p4, "Waist", "Extended Sartorial Tab with Side Buckles", 1));
                p4.getSpecifications().add(new ProductSpecification(p4, "Leg", "Straight Tapered with 2-inch Hem Turnup", 2));

                p4.getVariants().add(new ProductVariant(p4, "ATEL-TRS-30", "Olive Taupe", null, "30 Waist", BigDecimal.ZERO, 10));
                p4.getVariants().add(new ProductVariant(p4, "ATEL-TRS-32", "Olive Taupe", null, "32 Waist", BigDecimal.ZERO, 20));
                p4.getVariants().add(new ProductVariant(p4, "ATEL-TRS-34", "Olive Taupe", null, "34 Waist", BigDecimal.ZERO, 10));
                p4.getVariants().add(new ProductVariant(p4, "ATEL-TRS-36", "Olive Taupe", null, "36 Waist", BigDecimal.ZERO, 5));

                productRepository.save(p4);
            }

            // Product 5: Handcrafted Chelsea Boots
            if (shoesCat != null && massimo != null) {
                Product p5 = new Product();
                p5.setName("Handcrafted Italian Leather Chelsea Boots - Cognac Tan");
                p5.setSlug("handcrafted-italian-leather-chelsea-boots-cognac");
                p5.setSku("ATEL-BOT-CHEL-CGN");
                p5.setCategory(shoesCat);
                p5.setBrand(massimo);
                p5.setShortDescription("Hand-burnished full-grain Tuscan calfskin with Goodyear-welted soles.");
                p5.setDescription("Artisanally constructed in Tuscany using supple full-grain calf leather. Built with a Goodyear welted construction that can be re-soled for a lifetime of distinguished wear.");
                p5.setOriginalPrice(new BigDecimal("12999.00"));
                p5.setSellingPrice(new BigDecimal("9499.00"));
                p5.setDiscountPercentage(27);
                p5.setStockQuantity(30);
                p5.setActive(true);
                p5.setFeatured(true);
                p5.setBestSeller(true);
                p5.setNewArrival(false);
                p5.setAverageRating(new BigDecimal("4.94"));
                p5.setTotalReviews(118);
                p5.setWarrantyInfo("1-Year Artisan Sole Warranty");
                p5.setReturnPolicy("7-Day Try at Home & Easy Exchanges");

                p5.getImages().add(new ProductImage(p5, "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&q=80", "Chelsea Boots Cognac", 0, true));
                p5.getSpecifications().add(new ProductSpecification(p5, "Upper", "Full-Grain Italian Calfskin Leather", 0));
                p5.getSpecifications().add(new ProductSpecification(p5, "Construction", "Goodyear Welted with Vibram Half-Sole", 1));
                p5.getSpecifications().add(new ProductSpecification(p5, "Lining", "Breathable Soft Cowhide Lining", 2));

                p5.getVariants().add(new ProductVariant(p5, "ATEL-BOT-UK7", "Cognac Tan", null, "UK 7 / EU 41", BigDecimal.ZERO, 6));
                p5.getVariants().add(new ProductVariant(p5, "ATEL-BOT-UK8", "Cognac Tan", null, "UK 8 / EU 42", BigDecimal.ZERO, 10));
                p5.getVariants().add(new ProductVariant(p5, "ATEL-BOT-UK9", "Cognac Tan", null, "UK 9 / EU 43", BigDecimal.ZERO, 10));
                p5.getVariants().add(new ProductVariant(p5, "ATEL-BOT-UK10", "Cognac Tan", null, "UK 10 / EU 44", BigDecimal.ZERO, 4));

                productRepository.save(p5);
            }

            // Product 6: Suede Bomber Jacket
            if (jacketsCat != null && armani != null) {
                Product p6 = new Product();
                p6.setName("Suede Leather Flight Bomber Jacket - Warm Camel");
                p6.setSlug("suede-leather-flight-bomber-jacket-camel");
                p6.setSku("ATEL-JKT-BOM-CML");
                p6.setCategory(jacketsCat);
                p6.setBrand(armani);
                p6.setShortDescription("100% buttery goat suede with heavy two-way brass zippers and wool trim.");
                p6.setDescription("Elevate outerwear style. Tailored from ultra-soft, unlined velour goat suede with 100% merino ribbing on collar, cuffs, and hem. Pairs effortlessly with chinos or selvedge denim.");
                p6.setOriginalPrice(new BigDecimal("24999.00"));
                p6.setSellingPrice(new BigDecimal("18999.00"));
                p6.setDiscountPercentage(24);
                p6.setStockQuantity(25);
                p6.setActive(true);
                p6.setFeatured(true);
                p6.setBestSeller(false);
                p6.setNewArrival(true);
                p6.setAverageRating(new BigDecimal("4.98"));
                p6.setTotalReviews(45);
                p6.setWarrantyInfo("Lifetime Leather Care Guidance");
                p6.setReturnPolicy("7-Day Try at Home & Easy Exchanges");

                p6.getImages().add(new ProductImage(p6, "https://images.unsplash.com/photo-1495105787522-5334e3ffa0ef?w=800&q=80", "Suede Bomber Jacket", 0, true));
                p6.getSpecifications().add(new ProductSpecification(p6, "Leather", "100% Genuine Goat Velour Suede", 0));
                p6.getSpecifications().add(new ProductSpecification(p6, "Hardware", "Antiqued Solid Brass YKK Excella Zippers", 1));
                p6.getSpecifications().add(new ProductSpecification(p6, "Trim", "100% Merino Wool Ribbed Collar & Cuffs", 2));

                p6.getVariants().add(new ProductVariant(p6, "ATEL-JKT-S", "Warm Camel", null, "S", BigDecimal.ZERO, 5));
                p6.getVariants().add(new ProductVariant(p6, "ATEL-JKT-M", "Warm Camel", null, "M", BigDecimal.ZERO, 10));
                p6.getVariants().add(new ProductVariant(p6, "ATEL-JKT-L", "Warm Camel", null, "L", BigDecimal.ZERO, 7));
                p6.getVariants().add(new ProductVariant(p6, "ATEL-JKT-XL", "Warm Camel", null, "XL", BigDecimal.ZERO, 3));

                productRepository.save(p6);
            }

            // Product 7: Japanese Selvedge Raw Denim Jeans
            if (denimCat != null && levis != null) {
                Product p7 = new Product();
                p7.setName("Japanese Selvedge Raw Denim Jeans - Deep Indigo");
                p7.setSlug("japanese-selvedge-raw-denim-jeans-indigo");
                p7.setSku("ATEL-JNS-SLV-IND");
                p7.setCategory(denimCat);
                p7.setBrand(levis);
                p7.setShortDescription("14oz shuttle-loomed Okayama red-line selvedge with custom copper rivets.");
                p7.setDescription("Traditional shuttle-loomed 14oz raw selvedge denim woven in Okayama, Japan. Rigid unwashed character that conforms to your body, creating stunning personalized fading patterns.");
                p7.setOriginalPrice(new BigDecimal("8499.00"));
                p7.setSellingPrice(new BigDecimal("6499.00"));
                p7.setDiscountPercentage(24);
                p7.setStockQuantity(50);
                p7.setActive(true);
                p7.setFeatured(false);
                p7.setBestSeller(true);
                p7.setNewArrival(false);
                p7.setAverageRating(new BigDecimal("4.89"));
                p7.setTotalReviews(165);
                p7.setWarrantyInfo("Authentic Selvedge Shuttle-Loom Guarantee");
                p7.setReturnPolicy("7-Day Try at Home & Easy Exchanges");

                p7.getImages().add(new ProductImage(p7, "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&q=80", "Selvedge Jeans Indigo", 0, true));
                p7.getSpecifications().add(new ProductSpecification(p7, "Denim Weight", "14 oz Heavyweight Shuttle-Loomed Selvedge", 0));
                p7.getSpecifications().add(new ProductSpecification(p7, "Hardware", "Pure Copper Hidden Rivets & Doughnut Buttons", 1));
                p7.getSpecifications().add(new ProductSpecification(p7, "Fit", "Slim Tapered Cut with Chain-Stitched Hem", 2));

                p7.getVariants().add(new ProductVariant(p7, "ATEL-JNS-30", "Deep Indigo", null, "30W x 32L", BigDecimal.ZERO, 10));
                p7.getVariants().add(new ProductVariant(p7, "ATEL-JNS-32", "Deep Indigo", null, "32W x 32L", BigDecimal.ZERO, 20));
                p7.getVariants().add(new ProductVariant(p7, "ATEL-JNS-34", "Deep Indigo", null, "34W x 32L", BigDecimal.ZERO, 15));
                p7.getVariants().add(new ProductVariant(p7, "ATEL-JNS-36", "Deep Indigo", null, "36W x 34L", BigDecimal.ZERO, 5));

                productRepository.save(p7);
            }

            // Product 8: Pure Australian Merino Turtleneck
            if (knitwearCat != null && hugo != null) {
                Product p8 = new Product();
                p8.setName("Pure Merino Wool Knit Turtleneck Sweater - Oatmeal Heather");
                p8.setSlug("pure-merino-wool-knit-turtleneck-sweater-oatmeal");
                p8.setSku("ATEL-SWT-MER-OAT");
                p8.setCategory(knitwearCat);
                p8.setBrand(hugo);
                p8.setShortDescription("19.5-micron extra-fine Australian merino wool with seamless 3D knit.");
                p8.setDescription("Seamless 3D knit construction crafted from 100% extra-fine Australian merino wool. Naturally thermal regulating, anti-static, and pill-resistant for effortless winter layering.");
                p8.setOriginalPrice(new BigDecimal("7999.00"));
                p8.setSellingPrice(new BigDecimal("5999.00"));
                p8.setDiscountPercentage(25);
                p8.setStockQuantity(40);
                p8.setActive(true);
                p8.setFeatured(true);
                p8.setBestSeller(true);
                p8.setNewArrival(true);
                p8.setAverageRating(new BigDecimal("4.92"));
                p8.setTotalReviews(89);
                p8.setWarrantyInfo("Non-Pilling Wool Guarantee");
                p8.setReturnPolicy("7-Day Try at Home & Easy Exchanges");

                p8.getImages().add(new ProductImage(p8, "https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?w=800&q=80", "Merino Turtleneck Oatmeal", 0, true));
                p8.getSpecifications().add(new ProductSpecification(p8, "Yarn", "100% Extra-Fine 19.5-Micron Australian Merino", 0));
                p8.getSpecifications().add(new ProductSpecification(p8, "Construction", "Seamless 3D Whole-Garment Knit", 1));
                p8.getSpecifications().add(new ProductSpecification(p8, "Neckline", "Fold-Over Ribbed Roll-Neck Collar", 2));

                p8.getVariants().add(new ProductVariant(p8, "ATEL-SWT-S", "Oatmeal Heather", null, "S", BigDecimal.ZERO, 8));
                p8.getVariants().add(new ProductVariant(p8, "ATEL-SWT-M", "Oatmeal Heather", null, "M", BigDecimal.ZERO, 15));
                p8.getVariants().add(new ProductVariant(p8, "ATEL-SWT-L", "Oatmeal Heather", null, "L", BigDecimal.ZERO, 12));
                p8.getVariants().add(new ProductVariant(p8, "ATEL-SWT-XL", "Oatmeal Heather", null, "XL", BigDecimal.ZERO, 5));

                productRepository.save(p8);
            }

            log.info("Seeded 8 bespoke Men's Wear Atelier products.");

            // 6. Promotional Banners
            Banner b1 = new Banner();
            b1.setTitle("The Autumn / Winter '26 Lookbook");
            b1.setSubtitle("Hand-tailored Italian wool blazers, Normandy French linen, and timeless menswear silhouettes.");
            b1.setImageUrl("https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1600&q=80");
            b1.setLinkUrl("/shop?category=suits-blazers");
            b1.setBadgeText("SARTORIAL COLLECTION");
            b1.setDisplayOrder(1);
            b1.setActive(true);
            bannerRepository.save(b1);

            Banner b2 = new Banner();
            b2.setTitle("Refined Leisure & Linen");
            b2.setSubtitle("Breathable Normandy pure flax linen shirts and pleated smart trousers engineered for effortless style.");
            b2.setImageUrl("https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=1600&q=80");
            b2.setLinkUrl("/shop?category=shirts-polos");
            b2.setBadgeText("SUMMER RESORT '26");
            b2.setDisplayOrder(2);
            b2.setActive(true);
            bannerRepository.save(b2);

            log.info("Seeded Men's Wear editorial lookbook banners.");

            // 7. Store Settings
            storeSettingRepository.deleteAll();
            storeSettingRepository.save(new StoreSetting("store_name", "TECHNOVA ATELIER", "Men's Wear Brand Title"));
            storeSettingRepository.save(new StoreSetting("tagline", "Contemporary Menswear & Sartorial Tailoring", "Brand Tagline"));
            storeSettingRepository.save(new StoreSetting("currency", "INR", "Base Currency"));
            storeSettingRepository.save(new StoreSetting("currency_symbol", "₹", "Display Symbol"));
            storeSettingRepository.save(new StoreSetting("shipping_fee", "0.00", "Complimentary express delivery on all orders"));
            storeSettingRepository.save(new StoreSetting("free_shipping_threshold", "0.00", "Free shipping threshold"));
            storeSettingRepository.save(new StoreSetting("tax_rate_percentage", "12.00", "Standard Apparel GST tax rate"));
            storeSettingRepository.save(new StoreSetting("cod_enabled", "true", "Enable Cash on Delivery"));
            storeSettingRepository.save(new StoreSetting("support_email", "concierge@technovamenswear.com", "Styling concierge email"));
            log.info("Seeded Men's Wear store configuration settings.");
        }

        // 8. Coupons
        if (couponRepository.count() == 0) {
            Coupon c1 = new Coupon();
            c1.setCode("FIRSTLOOK10");
            c1.setDiscountType(CouponType.PERCENTAGE);
            c1.setDiscountValue(new BigDecimal("10.00"));
            c1.setMinOrderAmount(new BigDecimal("2000.00"));
            c1.setMaxDiscountAmount(new BigDecimal("3000.00"));
            c1.setUsageLimit(1000);
            c1.setActive(true);
            couponRepository.save(c1);

            Coupon c2 = new Coupon();
            c2.setCode("GENTLEMAN500");
            c2.setDiscountType(CouponType.FIXED);
            c2.setDiscountValue(new BigDecimal("500.00"));
            c2.setMinOrderAmount(new BigDecimal("3999.00"));
            c2.setMaxDiscountAmount(new BigDecimal("500.00"));
            c2.setUsageLimit(500);
            c2.setActive(true);
            couponRepository.save(c2);
            log.info("Seeded Sartorial Coupons (FIRSTLOOK10, GENTLEMAN500).");
        }

        // 9. Product Reviews for every seeded product
        if (reviewRepository.count() == 0) {
            User customerUser = userRepository.findByEmail("customer@technova.com").orElse(null);
            java.util.List<Product> allProducts = productRepository.findAll();

            String[][] templates = {
                {"Vikramaditya S.", "Impeccable fit & luxury finish", "Tailoring quality exceeded expectations. The drape, stitching, and fabric weight feel genuinely bespoke straight out of the garment bag.", "5"},
                {"Rohan Mehra", "Outstanding craftsmanship & comfort", "Wore this all day to client meetings and evening dinner. Breathable, sharp silhouette, and zero creasing.", "5"},
                {"Arjun Kapoor", "Worth every rupee", "True to size with refined detailing. Razorpay checkout was instant and delivery arrived neatly pressed on a wooden hanger.", "4"}
            };

            for (int i = 0; i < allProducts.size(); i++) {
                Product prod = allProducts.get(i);
                int sum = 0;
                int count = 0;
                for (int t = 0; t < 2; t++) {
                    String[] tpl = templates[(i + t) % templates.length];
                    Review rev = new Review();
                    rev.setProduct(prod);
                    if (t == 0 && customerUser != null) {
                        rev.setUser(customerUser);
                        rev.setReviewerName(customerUser.getFullName());
                    } else {
                        rev.setReviewerName(tpl[0]);
                    }
                    int ratingVal = Integer.parseInt(tpl[3]);
                    rev.setRating(ratingVal);
                    rev.setTitle(tpl[1]);
                    rev.setComment(tpl[2] + " (" + prod.getName() + ")");
                    rev.setVerifiedPurchase(true);
                    rev.setStatus(ReviewStatus.APPROVED);
                    reviewRepository.save(rev);
                    sum += ratingVal;
                    count++;
                }
                if (count > 0) {
                    prod.setAverageRating(BigDecimal.valueOf((double) sum / count).setScale(2, java.math.RoundingMode.HALF_UP));
                    prod.setTotalReviews(count);
                    productRepository.save(prod);
                }
            }
            log.info("Seeded verified customer reviews for all {} products.", allProducts.size());
        }

        log.info("Men's Wear Atelier Database Seed integrity check completed successfully.");
    }
}
