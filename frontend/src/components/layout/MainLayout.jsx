import { useContext } from 'react';
import { Outlet } from 'react-router-dom';
import { UIContext } from '../../contexts/UIContext';
import Sidebar from './Sidebar';
import Header from './Header';
import ToastContainer from '../common/ToastContainer';
import styles from './MainLayout.module.css';

export default function MainLayout() {
  const { sidebarCollapsed } = useContext(UIContext);

  return (
    <div className={styles.layout}>
      <Sidebar />
      <div className={[styles.main, sidebarCollapsed ? styles.collapsed : ''].filter(Boolean).join(' ')}>
        <Header />
        <main className={styles.content} id="main-content">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
