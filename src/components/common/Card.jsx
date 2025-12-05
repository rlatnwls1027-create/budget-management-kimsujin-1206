export default function Card({ 
  children, 
  className = '', 
  title,
  subtitle,
  action,
  noPadding = false,
  hover = false 
}) {
  return (
    <div 
      className={`
        bg-white rounded-card shadow-card
        ${hover ? 'card-hover' : ''}
        ${className}
      `}
    >
      {(title || action) && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            {title && <h3 className="font-semibold text-slate-800">{title}</h3>}
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-6'}>
        {children}
      </div>
    </div>
  )
}

