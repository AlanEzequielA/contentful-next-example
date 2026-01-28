import React from 'react';
import styles from './profile.module.css';

export default function ProfilePage() {
    return (
        <main className={styles.profileContainer}>
            <h1>My Profile</h1>
            <div className={styles.profileCard}>
                <div className={styles.profileAvatar}>
                    <span role="img" aria-label="avatar">👤</span>
                </div>
                <div className={styles.profileInfo}>
                    <h2>John Doe</h2>
                    <p>john.doe@example.com</p>
                    <p>Member since 2023</p>
                </div>
            </div>

            <div className={styles.profileSections}>
                <div className={styles.profileSection}>
                    <h3>Order History</h3>
                    <p>No recent orders</p>
                </div>
                <div className={styles.profileSection}>
                    <h3>Saved Addresses</h3>
                    <p>123 Main St, City, Country</p>
                </div>
            </div>
        </main>
    );
}
