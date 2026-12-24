import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, getCategory } from "@/lib/data/categories";
import { getProductsByCategory, products, SQUISHY_CATEGORY_SLUGS } from "@/lib/data/products";
import { toTitleCase } from "@/lib/utils";
import { breadcrumbJsonLd, categoryCrumbs, categoryDescription, categoryTitle } from "@/lib/seo";
import { optimizedSrc } from "@/lib/responsive-image";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { CategoryShop } from "@/components/shop/CategoryShop";
import { ProductGrid } from "@/components/product/ProductGrid";
import { PageHero } from "@/components/ui/PageHero";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const category = getCategory(params.slug);
  if (!category) return { title: "Category", robots: { index: false, follow: false } };
  const count = getProductsByCategory(category.slug).length;
  const titled = categoryTitle(category.name);
  const description = categoryDescription(category, count);
  const empty = count === 0;
  return {
    title: titled.metaTitle,
    description,
    alternates: { canonical: `/shop/${category.slug}/` },
    ...(empty
      ? { robots: { index: false, follow: true, googleBot: { index: false, follow: true } } }
      : {}),
    openGraph: {
      title: titled.full,
      description,
      url: `/shop/${category.slug}/`,
      images: [{ url: optimizedSrc(category.image, 1200), alt: category.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: titled.full,
      description,
      images: [optimizedSrc(category.image, 1200)],
    },
  };
}

export default function CategoryPage({ params }: Props) {
  const category = getCategory(params.slug);
  if (!category) notFound();

  const items = getProductsByCategory(category.slug);
  const parent = category.parentSlug ? getCategory(category.parentSlug) : undefined;
  const crumbs = categoryCrumbs(category, parent);
  const showSquishyPills = category.slug === "squishies" || category.parentSlug === "squishies";
  const moreSquishies =
    category.slug === "squishies"
      ? products.filter((product) => product.categorySlug === "squishies")
      : [];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs)) }}
      />
      <Breadcrumbs items={crumbs} />
      <PageHero
        image={category.image}
        eyebrow={`${items.length} products in this category`}
        title={category.name}
        description={category.longDescription}
      />
      <Section>
        <Container>
          {showSquishyPills ? (
            <div className="mb-6 flex flex-wrap justify-center gap-2">
              <Link
                href="/shop/squishies"
                className={`rounded-full border px-3 py-1.5 font-display text-xs font-bold shadow-soft transition ${
                  category.slug === "squishies"
                    ? "border-[#E85D8C] bg-[#E85D8C] text-white"
                    : "border-[#E85D8C]/30 bg-white text-ink-700 hover:border-[#E85D8C] hover:text-[#E85D8C]"
                }`}
              >
                All
                <span className="ml-1.5 opacity-80">({getProductsByCategory("squishies").length})</span>
              </Link>
              {SQUISHY_CATEGORY_SLUGS.map((slug) => {
                const sub = getCategory(slug);
                const count = getProductsByCategory(slug).length;
                if (!sub || !count) return null;
                const active = category.slug === slug;
                return (
                  <Link
                    key={slug}
                    href={`/shop/${slug}`}
                    className={`rounded-full border px-3 py-1.5 font-display text-xs font-bold shadow-soft transition ${
                      active
                        ? "border-[#E85D8C] bg-[#E85D8C] text-white"
                        : "border-[#E85D8C]/30 bg-white text-ink-700 hover:border-[#E85D8C] hover:text-[#E85D8C]"
                    }`}
                  >
                    {toTitleCase(sub.shortName)}
                    <span className="ml-1.5 opacity-80">({count})</span>
                  </Link>
                );
              })}
            </div>
          ) : null}
          {category.slug === "squishies" ? (
            <div className="space-y-12">
              {SQUISHY_CATEGORY_SLUGS.map((slug) => {
                const sub = getCategory(slug);
                const items = getProductsByCategory(slug);
                if (!sub || !items.length) return null;
                return (
                  <section key={slug} id={slug}>
                    <div className="mb-4 flex items-baseline justify-between gap-3">
                      <h2 className="font-display text-2xl font-bold text-ink-900">{sub.name}</h2>
                      <Link href={`/shop/${slug}`} className="text-sm font-semibold text-[#E85D8C]">
                        {items.length} {items.length === 1 ? "product" : "products"} →
                      </Link>
                    </div>
                    <ProductGrid products={items} compact wide />
                  </section>
                );
              })}
              {moreSquishies.length ? (
                <section id="more-squishies">
                  <div className="mb-4">
                    <h2 className="font-display text-2xl font-bold text-ink-900">More Squishies</h2>
                    <p className="mt-1 text-sm text-ink-500">
                      {moreSquishies.length} more squishies filed in this aisle.
                    </p>
                  </div>
                  <ProductGrid products={moreSquishies} compact wide />
                </section>
              ) : null}
            </div>
          ) : (
            <CategoryShop category={category} products={items} />
          )}
        </Container>
      </Section>
    </>
  );
}
