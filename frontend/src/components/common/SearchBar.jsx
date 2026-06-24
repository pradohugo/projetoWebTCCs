import { useState, useCallback } from 'react';
import { Search, X } from 'lucide-react';
import styles from './SearchBar.module.css';

export default function SearchBar({
  placeholder = 'Pesquisar...',
  onSearch,
  defaultValue = '',
}) {
  const [value, setValue] = useState(defaultValue);

  const handleChange = useCallback(
    (e) => {
      setValue(e.target.value);
      onSearch?.(e.target.value);
    },
    [onSearch]
  );

  const handleClear = useCallback(() => {
    setValue('');
    onSearch?.('');
  }, [onSearch]);

  return (
    <div className={styles.wrapper}>
      <span className={styles.icon} aria-hidden><Search size={16} /></span>
      <input
        type="search"
        className={styles.input}
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        aria-label={placeholder}
      />
      {value && (
        <button className={styles.clearBtn} onClick={handleClear} aria-label="Limpar pesquisa">
          <X size={14} />
        </button>
      )}
    </div>
  );
}
