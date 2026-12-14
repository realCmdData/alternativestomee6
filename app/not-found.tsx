import Link from "next/link";

export default function NotFound() {
  return (
    <div className="narrow" style={{ paddingBlock: "120px" }}>
      <h1>Page not found</h1>
      <p className="lede" style={{ margin: "20px 0 32px" }}>This page moved or never existed. The full list of alternatives is one click away.</p>
      <Link className="btn" href="/mee6-plugin-replacements">Browse by feature</Link>
    </div>
  );
}
