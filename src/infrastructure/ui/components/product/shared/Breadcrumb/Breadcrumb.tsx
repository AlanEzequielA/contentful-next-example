import Link from 'next/link';
import styles from './Breadcrumb.module.css';

interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface BreadcrumbProps {
    items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
    return (
        <div className={styles.pdpBreadcrumb}>
            {items.map((item, index) => (
                <span key={index}>
                    {index > 0 && ' / '}
                    {item.href ? (
                        <Link href={item.href}>{item.label}</Link>
                    ) : (
                        <span>{item.label}</span>
                    )}
                </span>
            ))}
        </div>
    );
}
