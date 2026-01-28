'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import styles from './SortDropdown.module.css';

export function SortDropdown() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const currentSort = searchParams.get('sort') || '';

    const sortOptions = [
        { value: '', label: 'Destacados' },
        // { value: 'best_selling', label: 'Más Vendido' }, // Index not provided
        { value: 'orderbyreleasedatedesc', label: 'Más recientes' },
        { value: 'orderbypricedesc', label: 'Precio: mayor a menor' },
        { value: 'orderbypriceasc', label: 'Precio: menor a mayor' },
        { value: 'orderbynameasc', label: 'De la A a la Z' },
        { value: 'orderbynamedesc', label: 'De la Z a la A' },
    ];

    const currentLabel = sortOptions.find(opt => opt.value === currentSort)?.label || 'Destacados';

    const handleSort = (value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value) {
            params.set('sort', value);
        } else {
            params.delete('sort');
        }

        // Reset page when sorting changes
        params.delete('page');

        router.push(`?${params.toString()}`);
        setIsOpen(false);
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className={styles.sortDropdownContainer} ref={dropdownRef}>
            <div className={styles.sortTrigger} onClick={() => setIsOpen(!isOpen)}>
                <span className={styles.sortIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 7H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M6 12H18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M10 17H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </span>
                <span className="sort-label">Ordenar por</span>
            </div>

            {isOpen && (
                <div className={styles.sortMenu}>
                    {sortOptions.map((option) => (
                        <button
                            key={option.value}
                            className={`${styles.sortOption} ${currentSort === option.value ? styles.active : ''}`}
                            onClick={() => handleSort(option.value)}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
