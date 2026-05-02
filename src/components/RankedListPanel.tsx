interface RankedListPanelProps {
  title: string
  items: Array<{ label: string; value: number }>
  emptyMessage: string
}

function RankedListPanel({ title, items, emptyMessage }: RankedListPanelProps) {
  return (
    <article className="panel">
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="emptyState">{emptyMessage}</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

export default RankedListPanel
