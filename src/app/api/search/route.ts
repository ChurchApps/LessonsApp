import { NextRequest, NextResponse } from "next/server";
import { textSearch } from "@/helpers/SearchHelper";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q");
  const limit = parseInt(searchParams.get("limit") || "20", 10);

  if (!query || query.trim().length === 0) {
    return NextResponse.json({ error: "Query parameter 'q' is required" }, { status: 400 });
  }

  try {
    const response = await textSearch(query, limit, { age: searchParams.get("age") || "", type: searchParams.get("type") || "" });
    return NextResponse.json(response);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "Search failed", message: "Search is unavailable right now. Please try again later." }, { status: 500 });
  }
}
