import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface NotificationItem {
  id: string;
  type: 'like' | 'answer' | 'note' | 'comment' | 'system';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  avatar?: string;
  actionUrl?: string;
}

interface DNDContextType {
  isDNDEnabled: boolean;
  toggleDND: () => void;
  notifications: NotificationItem[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => void;
  clearNotifications: () => void;
}

const DNDContext = createContext<DNDContextType | undefined>(undefined);

export function DNDProvider({ children }: { children: ReactNode }) {
  const [isDNDEnabled, setIsDNDEnabled] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    // Load DND preference and notifications from localStorage
    const savedDNDState = localStorage.getItem('studynet_dnd');
    const savedNotifications = localStorage.getItem('studynet_notifications');
    
    if (savedDNDState) {
      setIsDNDEnabled(JSON.parse(savedDNDState));
    }
    
    if (savedNotifications) {
      const parsed = JSON.parse(savedNotifications);
      setNotifications(parsed.map((n: any) => ({ ...n, timestamp: new Date(n.timestamp) })));
    } else {
      // Add some sample notifications
      const sampleNotifications: NotificationItem[] = [
        {
          id: '1',
          type: 'like',
          title: 'Priya Sharma liked your answer',
          message: 'Your answer to "What is the derivative of x²?" received a like',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
          read: false
        },
        {
          id: '2',
          type: 'answer',
          title: 'New answer to your question',
          message: 'Raj Kumar answered your question about "Supply and Demand"',
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
          read: false
        },
        {
          id: '3',
          type: 'note',
          title: 'New notes uploaded',
          message: 'Dr. Bikram Rai uploaded "Physics Class 12 - Electromagnetism Notes"',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
          read: true
        }
      ];
      setNotifications(sampleNotifications);
    }
  }, []);

  useEffect(() => {
    // Save notifications to localStorage
    localStorage.setItem('studynet_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const toggleDND = () => {
    const newState = !isDNDEnabled;
    setIsDNDEnabled(newState);
    localStorage.setItem('studynet_dnd', JSON.stringify(newState));
    
    // Add DND toggle notification
    addNotification({
      type: 'system',
      title: newState ? 'Do Not Disturb Enabled' : 'Do Not Disturb Disabled',
      message: newState ? 'You won\'t receive notifications 🔕' : 'You\'ll receive notifications 🔔'
    });
  };

  const addNotification = (notificationData: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
    // Don't add notifications if DND is enabled (except system notifications)
    if (isDNDEnabled && notificationData.type !== 'system') {
      return;
    }

    const newNotification: NotificationItem = {
      ...notificationData,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false
    };

    setNotifications(prev => [newNotification, ...prev]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <DNDContext.Provider value={{
      isDNDEnabled,
      toggleDND,
      notifications,
      unreadCount,
      markAsRead,
      markAllAsRead,
      addNotification,
      clearNotifications
    }}>
      {children}
    </DNDContext.Provider>
  );
}

export function useDND() {
  const context = useContext(DNDContext);
  if (context === undefined) {
    throw new Error('useDND must be used within a DNDProvider');
  }
  return context;
}