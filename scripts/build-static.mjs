import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";

const root = process.cwd();
const source = join(root, "static-site");
const output = join(root, "dist");
const dataFile = join(source, "data.json");

if (!existsSync(dataFile)) {
  throw new Error("Missing static-site/data.json; commit the bundled catalogue before building.");
}

const catalogue = JSON.parse(readFileSync(dataFile, "utf8"));
const template = readFileSync(join(source, "index.html"), "utf8");
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(source, output, { recursive: true });
cpSync(join(root, "public", "images"), join(output, "images"), { recursive: true });

const fontsSource = join(root, "src", "app", "fonts");
const fontsOutput = join(output, "fonts");
mkdirSync(fontsOutput, { recursive: true });
for (const filename of [
  "archivo-latin-wght-normal.woff2",
  "fraunces-latin-full-normal.woff2",
  "fraunces-latin-full-italic.woff2",
  "inter-latin-wght-normal.woff2",
  "LICENSE-Archivo.txt",
  "LICENSE-Fraunces.txt",
  "LICENSE-Inter.txt",
]) {
  cpSync(join(fontsSource, filename), join(fontsOutput, filename));
}

const routes = new Set([
  "/about",
  "/admin",
  "/contact",
  "/destinations",
  "/explore",
  "/gallery",
  "/login",
  "/packages",
  "/register",
  "/reviews",
  "/checkout",
  "/confirmation",
  "/dashboard",
  "/dashboard/bookings",
  "/dashboard/payments",
  "/dashboard/reviews",
  "/dashboard/settings",
  "/dashboard/wishlist",
]);

for (const destination of catalogue.destinations ?? []) {
  if (destination.slug) routes.add(`/destinations/${destination.slug}`);
}
for (const pkg of catalogue.packages ?? []) {
  if (pkg.slug) {
    routes.add(`/packages/${pkg.slug}`);
    routes.add(`/booking/${pkg.slug}`);
  }
}

for (const route of routes) {
  const directory = resolve(output, `.${route}`);
  if (!directory.startsWith(`${output}/`)) {
    throw new Error(`Refusing to generate an unsafe route: ${route}`);
  }
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, "index.html"), template);
}

// Vercel serves this for unknown paths; the same client shell renders a friendly 404.
writeFileSync(join(output, "404.html"), template);

const apiArtifacts = [];
if (existsSync(join(output, "api"))) apiArtifacts.push("api");
if (apiArtifacts.length) throw new Error("Static output must not contain API routes.");

console.log(
  `Built backend-free static site: ${routes.size + 1} route shells, ${catalogue.destinations?.length ?? 0} destinations, ${catalogue.packages?.length ?? 0} journeys.`,
);
console.log(`Output: ${output}`);
