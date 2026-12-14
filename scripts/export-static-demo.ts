/**
 * Refresh the static frontend's public demo catalogue from the local seed DB.
 * This is an optional maintainer task; `npm run build:static` never connects to
 * PostgreSQL and uses the committed static-site/data.json snapshot.
 */
import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("Set DATABASE_URL locally before exporting demo content.");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    const [destinations, packages, categories, reviews] = await Promise.all([
      prisma.destination.findMany({
        where: { published: true },
        include: { images: { orderBy: { sortOrder: "asc" } } },
        orderBy: [{ featured: "desc" }, { rating: "desc" }],
      }),
      prisma.tourPackage.findMany({
        where: { published: true },
        include: {
          images: { orderBy: { sortOrder: "asc" } },
          itinerary: { orderBy: { dayNumber: "asc" } },
          dates: { where: { active: true }, orderBy: { date: "asc" } },
          destination: { select: { name: true, slug: true, city: true, country: true } },
          category: { select: { name: true, slug: true } },
        },
        orderBy: [{ featured: "desc" }, { rating: "desc" }],
      }),
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.review.findMany({
        where: { status: "APPROVED", isSample: true },
        include: {
          user: { select: { name: true } },
          package: { select: { name: true, slug: true } },
          dest: { select: { name: true, slug: true } },
        },
        orderBy: [{ rating: "desc" }, { createdAt: "asc" }],
      }),
    ]);

    const output = {
      generatedAt: new Date().toISOString(),
      destinations,
      packages,
      categories,
      reviews,
    };
    await mkdir("static-site", { recursive: true });
    await writeFile(
      "static-site/data.json",
      `${JSON.stringify(output, null, 2)}\n`,
    );
    console.log(
      `Exported ${destinations.length} destinations, ${packages.length} packages, ${reviews.length} sample reviews to static-site/data.json.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
