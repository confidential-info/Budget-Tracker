import { upgradeList } from "../data";

const statusStyles = {
  Completed: "bg-icon-success text-content-inverse",
  "In Progress": "bg-surface-accent text-content-accent",
  Planned: "bg-surface-muted text-content-secondary",
};

function Upgrades() {
  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-content-primary">
          Plans for Further
        </h2>
        <p className="mt-1 text-content-muted">
          A look at the improvements and features planned for Budget Tracker.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {upgradeList.map((upgrade) => (
          <article
            key={upgrade.id}
            className="flex flex-col rounded-lg border border-line-primary bg-surface-card p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-content-primary">
                {upgrade.title}
              </h3>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                  statusStyles[upgrade.status] ||
                  "bg-surface-muted text-content-secondary"
                }`}
              >
                {upgrade.status}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-content-secondary">
              {upgrade.description}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export default Upgrades;
