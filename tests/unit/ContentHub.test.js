const React = require("react");
const { render, screen, fireEvent, within } = require("@testing-library/react");
// Render the settled layout without waiting for Framer Motion timers in jsdom.
jest.mock("framer-motion", () => {
  const { createElement } = require("react");
  const element =
    (tag) =>
    ({ initial, animate, transition, whileHover, ...props }) =>
      createElement(tag, props);
  return {
    motion: {
      section: element("section"),
      article: element("article"),
      div: element("div"),
    },
  };
});
const ContentHub = require("../../src/components/ContentHub").default;

describe("ContentHub", () => {
  const open = jest.fn();
  const cards = () => screen.queryAllByRole("article");
  const filter = (name) => screen.getByRole("button", { name });
  const search = (value) =>
    fireEvent.change(screen.getByRole("textbox", { name: "Search content" }), {
      target: { value },
    });
  beforeEach(() => {
    open.mockClear();
    render(React.createElement(ContentHub, { onContentClick: open }));
  });

  it("labels the content section", () => {
    const hub = screen.getByRole("region", { name: "Content Hub" });
    expect(
      within(hub).getByRole("heading", { level: 2, name: "Content Hub" }),
    ).toBeVisible();
  });
  it("shows every category", () => {
    const group = screen.getByRole("group", { name: "Categories" });
    expect(
      within(group)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual([
      "All",
      "Text & Writing",
      "Image Generation",
      "Code & Development",
      "Video & Animation",
      "Audio & Music",
      "Ethics",
      "Design & Creativity",
    ]);
  });
  it("shows six titled resources with All selected", () => {
    expect(filter("All")).toHaveAttribute("aria-pressed", "true");
    expect(cards()).toHaveLength(6);
    for (const card of cards())
      expect(within(card).getByRole("heading", { level: 3 })).toBeVisible();
  });
  it("keeps reading time, rating and difficulty with the correct article", () => {
    const first = within(cards()[0]);
    for (const label of ["10 min", "4.8"])
      expect(first.getByText(label)).toBeVisible();
    expect(
      first.getByText("Beginner", { selector: "[data-difficulty]" }),
    ).toBeVisible();
  });
  it("opens the selected article exactly once", () => {
    fireEvent.click(
      screen.getByRole("link", { name: /AI Ethics in Content Creation/ }),
    );
    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith(2);
  });
  it("uses keyboard-focusable links with real destinations", () => {
    screen.getAllByRole("link").forEach((link, i) => {
      link.focus();
      expect(link).toHaveFocus();
      expect(link).toHaveAttribute("href", "/content/" + (i + 1));
      expect(link).toHaveAccessibleName(/Read more about /);
    });
  });
  it("leaves modified clicks to the browser", () => {
    expect(
      fireEvent.click(screen.getAllByRole("link")[0], { ctrlKey: true }),
    ).toBe(true);
    expect(open).not.toHaveBeenCalled();
  });
  it("exposes a single pressed category", () => {
    filter("Ethics").focus();
    expect(filter("Ethics")).toHaveFocus();
    fireEvent.click(filter("Ethics"));
    expect(screen.getAllByRole("button", { pressed: true })).toEqual([
      filter("Ethics"),
    ]);
  });
  it("filters by topic and restores all resources", () => {
    fireEvent.click(filter("Text & Writing"));
    expect(cards()).toHaveLength(2);
    expect(
      screen.getByRole("heading", { name: /Prompt Engineering/ }),
    ).toBeVisible();
    fireEvent.click(filter("All"));
    expect(cards()).toHaveLength(6);
  });
  it("matches mixed-case title queries", () => {
    search("hUgGiNg FaCe");
    expect(cards()).toHaveLength(1);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/content/3");
  });
  it("combines search and category constraints", () => {
    search("ChatGPT");
    fireEvent.click(filter("Ethics"));
    expect(cards()).toHaveLength(0);
    expect(screen.getByText("No content found")).toBeVisible();
    search("");
    expect(screen.getByRole("link")).toHaveAttribute("href", "/content/2");
  });
  it("shows an empty state for unpopulated topics", () => {
    fireEvent.click(filter("Audio & Music"));
    expect(
      screen.getByRole("heading", { name: "No content found" }),
    ).toBeVisible();
  });
  it("keeps original ids after filtering", () => {
    fireEvent.click(filter("Design & Creativity"));
    fireEvent.click(screen.getByRole("link"));
    expect(open).toHaveBeenCalledWith(6);
  });
  it("lays cards out across one, two and three columns", () => {
    expect(cards()[0].parentElement).toHaveClass(
      "grid",
      "grid-cols-1",
      "md:grid-cols-2",
      "lg:grid-cols-3",
    );
  });
  it("keeps search usable on narrow screens", () => {
    expect(screen.getByRole("textbox")).toHaveClass("w-full", "md:w-1/3");
  });
  it("does not open content while browsing filters", () => {
    search("AI");
    fireEvent.click(filter("Ethics"));
    expect(open).not.toHaveBeenCalled();
  });
});
