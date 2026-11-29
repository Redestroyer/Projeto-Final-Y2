'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  userName?: string;
  userAvatar?: string;
  onMenuClick?: () => void;
  showMenuButton?: boolean;
  showNotifications?: boolean;
  notificationCount?: number;
  onNotificationsClick?: () => void;
  onProfileClick?: () => void;
  onSettingsClick?: () => void;
  className?: string;
}

export function Header({
  title,
  subtitle,
  actions,
  userName,
  userAvatar,
  onMenuClick,
  showMenuButton = true,
  showNotifications = false,
  notificationCount = 0,
  onNotificationsClick,
  onProfileClick,
  onSettingsClick,
  className,
}: HeaderProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotificationsMenu, setShowNotificationsMenu] = useState(false);

  return (
    <header className={cn('sticky top-0 z-30 bg-white border-b border-gray-neutral', className)}>
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center gap-4">
          {showMenuButton && onMenuClick && (
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-gray-light transition-colors"
              aria-label="Abrir menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
          <div>
            <h1 className="text-lg sm:text-xl font-semibold text-text-primary">{title}</h1>
            {subtitle && <p className="text-sm text-text-secondary">{subtitle}</p>}
          </div>
        </div>

        
        <div className="flex items-center gap-4">
          {actions && <div className="flex items-center gap-3">{actions}</div>}

          
          {showNotifications && (
            <div className="relative">
              <button
                onClick={onNotificationsClick || (() => setShowNotificationsMenu(!showNotificationsMenu))}
                className="relative p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-gray-light transition-colors"
                aria-label="Notificações"
                aria-expanded={showNotificationsMenu}
                aria-haspopup="true"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {notificationCount > 0 && (
                  <Badge variant="danger" className="absolute -top-1 -right-1 min-w-[18px] h-5 px-1.5 text-xs">
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </Badge>
                )}
              </button>

              {showNotificationsMenu && (
                <Modal isOpen={showNotificationsMenu} onClose={() => setShowNotificationsMenu(false)} size="md">
                  <div className="py-2">
                    <div className="px-4 py-3 border-b border-gray-neutral flex items-center justify-between">
                      <h3 className="text-sm font-medium text-text-primary">Notificações</h3>
                      <button
                        onClick={() => setShowNotificationsMenu(false)}
                        className="p-1 rounded-lg text-text-secondary hover:text-text-primary hover:bg-gray-light transition-colors"
                        aria-label="Fechar"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    <nav className="py-2 max-h-96 overflow-y-auto">
                      <p className="px-4 py-8 text-center text-sm text-text-secondary">
                        Nenhuma notificação no momento
                      </p>
                    </nav>
                  </div>
                </Modal>
              )}
            </div>
          )}

          {userName && (
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-light transition-colors"
                aria-expanded={showProfileMenu}
                aria-haspopup="true"
              >
                <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                  {userAvatar ? (
                    <img src={userAvatar} alt="" className="w-8 h-8 rounded-full" />
                  ) : (
                    <span className="text-orange-700 font-semibold text-sm">
                      {userName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="hidden sm:block text-sm font-medium text-text-primary">{userName}</span>
                <svg className={cn('w-4 h-4 text-text-secondary', showProfileMenu && 'rotate-180')} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <Modal isOpen={showProfileMenu} onClose={() => setShowProfileMenu(false)} size="sm">
                <div className="py-2">
                  <div className="px-4 py-3 border-b border-gray-neutral">
                    <p className="text-sm font-medium text-text-primary">{userName}</p>
                    <p className="text-xs text-text-secondary truncate max-w-[200px]">{userAvatar || 'Nenhum avatar'}</p>
                  </div>
                  <nav className="py-2">
                    <button
                      onClick={() => { setShowProfileMenu(false); onProfileClick?.(); }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-gray-light transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Perfil
                    </button>
                    <button
                      onClick={() => { setShowProfileMenu(false); onSettingsClick?.(); }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-gray-light transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Configurações
                    </button>
                  </nav>
                </div>
              </Modal>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}