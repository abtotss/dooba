import { useEffect } from "react";
import { trpc } from "@/lib/trpc";

interface SEOProps {
  title?: string;
  description?: string;
  type?: "website" | "menu";
}

export function SEO({ title, description, type = "website" }: SEOProps) {
  const { data: businessInfo } = trpc.business.info.useQuery();
  const { data: menuItems } = trpc.menu.list.useQuery();

  useEffect(() => {
    if (!businessInfo) return;

    // Update page title
    const pageTitle = title
      ? `${title} | ${businessInfo.name}`
      : `${businessInfo.name} - Fresh Natural Juices & Pastries in Bauchi`;
    document.title = pageTitle;

    // Update meta description
    const metaDescription = description || businessInfo.description || "";
    let metaTag = document.querySelector('meta[name="description"]');
    if (!metaTag) {
      metaTag = document.createElement("meta");
      metaTag.setAttribute("name", "description");
      document.head.appendChild(metaTag);
    }
    metaTag.setAttribute("content", metaDescription);

    // Add Open Graph tags
    const ogTags = [
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: metaDescription },
      { property: "og:type", content: type === "menu" ? "restaurant.menu" : "website" },
      { property: "og:site_name", content: businessInfo.name },
    ];

    ogTags.forEach(({ property, content }) => {
      let tag = document.querySelector(`meta[property="${property}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("property", property);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    });

    // Add LocalBusiness JSON-LD
    const hours = businessInfo.hours ? JSON.parse(businessInfo.hours) : {};
    const openingHours = Object.entries(hours)
      .filter(([, time]) => time !== "Closed")
      .map(([day, time]) => `${day.charAt(0).toUpperCase() + day.slice(1)} ${time}`);

    const localBusinessSchema = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "@id": `https://doobatastyblends.com/#business`,
      name: businessInfo.name,
      description: businessInfo.description,
      image: "/images/orange-juice.jpg",
      telephone: businessInfo.phone,
      email: businessInfo.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: businessInfo.address,
        addressLocality: businessInfo.city,
        addressRegion: businessInfo.state,
        postalCode: businessInfo.postalCode,
        addressCountry: businessInfo.country,
      },
      geo: businessInfo.latitude && businessInfo.longitude ? {
        "@type": "GeoCoordinates",
        latitude: parseFloat(businessInfo.latitude),
        longitude: parseFloat(businessInfo.longitude),
      } : undefined,
      openingHours: openingHours,
      priceRange: "₦₦",
      servesCuisine: "Healthy Juices and Pastries",
      paymentAccepted: "Cash, Mobile Money",
    };

    // Add Menu JSON-LD if on menu page
    let schemas: any[] = [localBusinessSchema];
    
    if (type === "menu" && menuItems && menuItems.length > 0) {
      const menuSchema = {
        "@context": "https://schema.org",
        "@type": "Menu",
        name: `${businessInfo.name} Menu`,
        description: "Fresh juices, smoothies, and pastries",
        hasMenuSection: [
          {
            "@type": "MenuSection",
            name: "Fresh Juices",
            hasMenuItem: menuItems
              .filter((item) => item.categoryId === 1)
              .map((item) => ({
                "@type": "MenuItem",
                name: item.name,
                description: item.description,
                offers: {
                  "@type": "Offer",
                  price: (item.price / 100).toFixed(2),
                  priceCurrency: "NGN",
                },
                suitableForDiet: [
                  item.isVegan ? "https://schema.org/VeganDiet" : null,
                  item.isDairyFree ? "https://schema.org/GlutenFreeDiet" : null,
                ].filter(Boolean),
              })),
          },
          {
            "@type": "MenuSection",
            name: "Smoothies",
            hasMenuItem: menuItems
              .filter((item) => item.categoryId === 2)
              .map((item) => ({
                "@type": "MenuItem",
                name: item.name,
                description: item.description,
                offers: {
                  "@type": "Offer",
                  price: (item.price / 100).toFixed(2),
                  priceCurrency: "NGN",
                },
              })),
          },
          {
            "@type": "MenuSection",
            name: "Pastries",
            hasMenuItem: menuItems
              .filter((item) => item.categoryId === 3)
              .map((item) => ({
                "@type": "MenuItem",
                name: item.name,
                description: item.description,
                offers: {
                  "@type": "Offer",
                  price: (item.price / 100).toFixed(2),
                  priceCurrency: "NGN",
                },
              })),
          },
        ],
      };
      schemas.push(menuSchema);
    }

    // Remove existing schema script
    const existingScript = document.querySelector('script[type="application/ld+json"]');
    if (existingScript) {
      existingScript.remove();
    }

    // Add new schema script
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.text = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
    document.head.appendChild(script);
  }, [businessInfo, menuItems, title, description, type]);

  return null;
}
