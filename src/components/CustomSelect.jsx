import { Check, ChevronDown } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

export function CustomSelect({
  id,
  value,
  onChange,
  options,
  ariaLabel,
  ariaLabelledBy,
  placeholder = 'Select an option',
  compact = false,
  align = 'start',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [openUpward, setOpenUpward] = useState(false)
  const [alignEnd, setAlignEnd] = useState(align === 'end')
  const [activeIndex, setActiveIndex] = useState(-1)

  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const listRef = useRef(null)
  const listboxId = useId()
  const shouldReduceMotion = useReducedMotion()

  const selectedIndex = options.findIndex((opt) => opt.value === value)
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null

  const updatePlacement = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    setOpenUpward(spaceBelow < 220 && spaceAbove > spaceBelow)

    const estimatedMenuWidth = Math.max(rect.width, 210)
    if (align === 'end') {
      const wouldClipLeft = rect.right - estimatedMenuWidth < 12
      const fitsOnRight = window.innerWidth - rect.left >= estimatedMenuWidth + 12
      setAlignEnd(!(wouldClipLeft && fitsOnRight))
    } else {
      const wouldClipRight =
        rect.left + estimatedMenuWidth > window.innerWidth - 12
      const fitsOnLeft = rect.right >= estimatedMenuWidth + 12
      setAlignEnd(wouldClipRight && fitsOnLeft)
    }
  }, [align])

  const openMenu = useCallback(
    (initialIdx) => {
      updatePlacement()
      triggerRef.current?.focus({ preventScroll: true })
      const fallbackIdx = selectedIndex >= 0 ? selectedIndex : 0
      setActiveIndex(
        typeof initialIdx === 'number'
          ? initialIdx
          : options.length > 0
            ? fallbackIdx
            : -1,
      )
      setIsOpen(true)
    },
    [options.length, selectedIndex, updatePlacement],
  )

  const closeMenu = useCallback((restoreFocus = false) => {
    setIsOpen(false)
    setActiveIndex(-1)
    if (restoreFocus) {
      triggerRef.current?.focus()
    }
  }, [])

  const selectOption = useCallback(
    (option) => {
      if (!option) return
      onChange(option.value)
      closeMenu(true)
    },
    [closeMenu, onChange],
  )

  useEffect(() => {
    if (!isOpen) return undefined

    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        closeMenu(false)
      }
    }

    const handleWindowResize = () => {
      updatePlacement()
    }

    const handleEscapeCapture = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeMenu(true)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleEscapeCapture, true)
    window.addEventListener('resize', handleWindowResize)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleEscapeCapture, true)
      window.removeEventListener('resize', handleWindowResize)
    }
  }, [closeMenu, isOpen, updatePlacement])

  useEffect(() => {
    if (!isOpen || activeIndex < 0 || !listRef.current) return
    const activeEl = listRef.current.children[activeIndex]
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' })
    }
  }, [activeIndex, isOpen])

  const handleKeyDown = (event) => {
    if (options.length === 0) return

    if (!isOpen) {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault()
        if (event.key === 'ArrowUp') {
          openMenu(selectedIndex >= 0 ? selectedIndex : options.length - 1)
        } else {
          openMenu(selectedIndex >= 0 ? selectedIndex : 0)
        }
      }
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex((prev) => (prev + 1) % options.length)
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex((prev) =>
          prev <= 0 ? options.length - 1 : prev - 1,
        )
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(0)
        break
      case 'End':
        event.preventDefault()
        setActiveIndex(options.length - 1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (activeIndex >= 0 && options[activeIndex]) {
          selectOption(options[activeIndex])
        }
        break
      case 'Escape':
        event.preventDefault()
        event.stopPropagation()
        closeMenu(true)
        break
      case 'Tab':
        closeMenu(false)
        break
      default:
        break
    }
  }

  const SelectedIcon = selectedOption?.icon

  return (
    <div
      ref={rootRef}
      className={`kensho-select ${compact ? 'kensho-select--compact' : ''} ${isOpen ? 'kensho-select--open' : ''}`}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={
          isOpen && activeIndex >= 0
            ? `${listboxId}-opt-${activeIndex}`
            : undefined
        }
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={`kensho-select__trigger ${compact ? 'kensho-select__trigger--compact' : ''}`}
        onClick={() => (isOpen ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
      >
        <span className="kensho-select__value">
          {SelectedIcon && (
            <SelectedIcon
              size={14}
              className={`kensho-select__icon ${selectedOption?.tone ? `kensho-select__icon--${selectedOption.tone}` : ''}`}
              aria-hidden="true"
            />
          )}
          <span className="kensho-select__label">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          size={15}
          className={`kensho-select__chevron ${isOpen ? 'kensho-select__chevron--open' : ''}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            tabIndex={-1}
            aria-label={ariaLabel || 'Options'}
            className={`kensho-select__menu ${openUpward ? 'kensho-select__menu--up' : ''} ${alignEnd ? 'kensho-select__menu--end' : ''}`}
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.96, y: openUpward ? 6 : -6 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: openUpward ? 4 : -4 }
            }
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            {options.map((option, index) => {
              const Icon = option.icon
              const isSelected = option.value === value
              const isActive = index === activeIndex
              return (
                <li
                  key={option.value}
                  id={`${listboxId}-opt-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  className={`kensho-select__option ${isSelected ? 'kensho-select__option--selected' : ''} ${isActive ? 'kensho-select__option--active' : ''}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(e) => {
                    // Prevent button blur before option selection completes
                    e.preventDefault()
                  }}
                  onClick={() => selectOption(option)}
                >
                  <span className="kensho-select__option-main">
                    {Icon && (
                      <Icon
                        size={14}
                        className={`kensho-select__icon ${option.tone ? `kensho-select__icon--${option.tone}` : ''}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="kensho-select__option-text">
                      {option.label}
                    </span>
                  </span>
                  {isSelected && (
                    <Check
                      size={14}
                      className="kensho-select__check"
                      aria-hidden="true"
                    />
                  )}
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
