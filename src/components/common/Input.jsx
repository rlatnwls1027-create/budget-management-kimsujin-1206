import { forwardRef } from 'react'

const Input = forwardRef(function Input({
  label,
  error,
  helper,
  type = 'text',
  className = '',
  inputClassName = '',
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
      <input
        ref={ref}
        type={type}
        className={`
          w-full px-4 py-2.5 
          border border-slate-200 rounded-card
          text-slate-800 placeholder-slate-400
          transition-all duration-200
          focus:border-primary focus:ring-2 focus:ring-primary/20
          disabled:bg-slate-50 disabled:text-slate-500
          ${error ? 'border-accent focus:border-accent focus:ring-accent/20' : ''}
          ${inputClassName}
        `}
        {...props}
      />
      {error && (
        <p className="mt-1.5 text-sm text-accent">{error}</p>
      )}
      {helper && !error && (
        <p className="mt-1.5 text-sm text-slate-500">{helper}</p>
      )}
    </div>
  )
})

export default Input

