import { cfImage } from "@/lib/imageUrl";
import { useParams, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { articlesBySlug } from "@/content";
import { SeoHead } from "@/components/SeoHead";
import { InspirationImageCarousel } from "@/components/inspiration/InspirationImageCarousel";
import { InspirationContentBlock } from "@/components/inspiration/InspirationContentBlock";
import { InspirationRelatedTiles } from "@/components/inspiration/InspirationRelatedTiles";
import { InspirationCrossSection } from "@/components/inspiration/InspirationCrossSection";
import { MaterialZoomContainer } from "@/components/inspiration/MaterialZoomContainer";
import { FAQSection } from "@/components/FAQSection";
import { inspirationPages } from "@/content";
import { LeanWidget } from "@/components/tools/LeanWidget";
import { widgetForSlug } from "@/content/tools/widgetForSlug";
import { AdSlot } from "@/components/AdSlot";

const inspirationBySlug = new Map(inspirationPages.map((p) => [p.slug, p]));

const InspirationPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const page = inspirationBySlug.get(slug ?? "");

  if (!page) return null;

  const allImages = [
    { url: page.ogImage, alt: page.heroAlt },
    ...(page.additionalImages ?? []),
  ];
  const isMulti = allImages.length >= 2;

  return (
    <>
      <SeoHead
        title={page.title}
        description={page.metaDescription}
        ogImage={page.ogImage}
        canonical={`/inspiration/${page.slug}`}
        keywords={page.targetKeywords}
        faqs={page.faqs}
        imageGallery={allImages}
      />
      <Header />
      <main className="max-w-4xl mx-auto px-5 py-28 md:py-36">
        <div className="space-y-8">
          <div className="md:grid md:grid-cols-2 md:gap-10 md:items-start">
            <div className="md:sticky md:top-28">
              <InspirationImageCarousel images={allImages} headline={page.headline} dominantColor={page.dominantColor} />
            </div>
            <div className="space-y-6">
              <h1 className="hidden md:block text-4xl lg:text-5xl font-display font-bold text-foreground leading-tight">
                {page.headline}
              </h1>
              <InspirationContentBlock body={page.contentBlock} />
              {!isMulti && (
                <MaterialZoomContainer image={page.ogImage} alt={page.heroAlt} />
              )}
            </div>
          </div>
          <AdSlot unit="in-article" />
          {page.additionalImages && page.additionalImages.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {page.additionalImages.map((img) => (
                <figure key={img.url} className="overflow-hidden rounded-xl border border-border">
                  <img
                    src={cfImage(img.url, 900)}
                    alt={img.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto"
                  />
                  <figcaption className="px-3 py-2 text-xs font-body text-muted-foreground">{img.alt}</figcaption>
                </figure>
              ))}
            </div>
          )}
          <LeanWidget widget={widgetForSlug(page.slug, page.pillar)} source={`inspiration/${page.slug}`} />
          <InspirationRelatedTiles currentSlug={page.slug} pillar={page.pillar} />
          <InspirationCrossSection currentSlug={page.slug} currentPillar={page.pillar} />
          {page.relatedArticles && page.relatedArticles.length > 0 && (
            <div className="pt-6 border-t border-border/40">
              <p className="text-xs font-body text-muted-foreground mb-3">Featured in</p>
              <div className="flex gap-3 flex-wrap">
                {page.relatedArticles.map((ref) => {
                  const article = articlesBySlug.get(`${ref.pillar}/${ref.slug}`);
                  if (!article) return null;
                  return (
                    <Link
                      key={ref.slug}
                      to={`/blog/${ref.pillar}/${ref.slug}`}
                      className="text-sm font-body font-medium text-primary hover:underline"
                    >
                      {article.headline} →
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
          {page.faqs && page.faqs.length > 0 && (
            <FAQSection faqs={page.faqs} />
          )}
          <AdSlot unit="multiplex" />
        </div>
      </main>
      <Footer />
    </>
  );
};

export default InspirationPage;
