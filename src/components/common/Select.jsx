import { forwardRef } from 'react'

const Select = forwardRef(function Select({
  label,
  error,
  options = [],
  placeholder = '선택하세요',
  className = '',
  selectClassName = '',
  required = false,
  ...props
}, ref) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-accent ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          className={`
            w-full px-4 py-2.5 
            border border-slate-200 rounded-card
            text-slate-800
            appearance-none
            bg-white
            transition-all duration-200
            focus:border-primary focus:ring-2 focus:ring-primary/20
            disabled:bg-slate-50 disabled:text-slate-500
            ${error ? 'border-accent focus:border-accent focus:ring-accent/20' : ''}
            ${selectClassName}
          `}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-accent">{error}</p>
      )}
    </div>
  )
})

export default Select

