import ModuleBar from "./ModuleBar";
import type { Stage } from "../lib/revealSequence";

interface Product {
  name: string;
  what: string;
  when: string;
  problem: string;
}

const PRODUCTS: Product[] = [
  {
    name: "Growth Websites",
    what: "A site built to move a visitor toward one clear action.",
    when: "Your current site explains the business but doesn't convert.",
    problem: "Traffic that doesn't turn into leads.",
  },
  {
    name: "Landing Pages",
    what: "One page, one offer, no distractions.",
    when: "You're running a campaign and need a destination built for that one message.",
    problem: "Paid traffic landing on a homepage that wasn't built to close.",
  },
  {
    name: "SnapQuote AI",
    what: "Turns a job description into a structured estimate in seconds.",
    when: "You're losing time to manual quoting and slow callbacks.",
    problem: "Response time costing you the job before you even bid.",
  },
  {
    name: "IronBook",
    what: "A trust ledger that records real project history, not paid reviews.",
    when: "Your reputation is real but invisible to people who haven't worked with you yet.",
    problem: "Buyers can't tell a good operator from a good marketer.",
  },
  {
    name: "Blueprint",
    what: "A guided reentry system that turns a fresh start into clear, practical next steps.",
    when: "Someone needs one place to organize employment, housing, education, documents, and support after incarceration.",
    problem: "Critical reentry resources are scattered, difficult to navigate, and easy to lose track of.",
  },
  {
    name: "Direction Systems",
    what: "A clear sequence of what to build next, and why.",
    when: "You have more ideas than time and need to know what matters first.",
    problem: "Effort spent on the wrong priority.",
  },
];

interface ProductGridProps {
  stage: Stage;
  partial: string;
}

export default function ProductGrid({ stage, partial }: ProductGridProps) {
  return (
    <section className="console-module" id="systems">
      <ModuleBar
        index="05"
        label="Systems we build"
        statusText="Available"
        stage={stage}
        loadingPartial={partial}
      />
      <div className={`container module-body ${stage === "ready" ? "module-body--active" : "module-body--pending"}`}>
        <div className="products__grid">
          {PRODUCTS.map((product) => (
            <div className="product-card" key={product.name}>
              <h3 className="product-card__name">{product.name}</h3>

              <div className="product-card__row">
                <span className="product-card__key mono">What it does</span>
                <p className="product-card__val">{product.what}</p>
              </div>
              <div className="product-card__row">
                <span className="product-card__key mono">When it makes sense</span>
                <p className="product-card__val">{product.when}</p>
              </div>
              <div className="product-card__row">
                <span className="product-card__key mono">Growth problem solved</span>
                <p className="product-card__val">{product.problem}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
