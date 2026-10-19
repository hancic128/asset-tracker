import { useState, useEffect, useRef } from 'react';
import { Bell, LogOut, CreditCard, CheckCircle2, Webhook } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Subscription, StoredValueCard } from '@/lib/types';
import { collectReminders, DUE_WINDOW_DAYS, CARD_WINDOW_DAYS } from '@/lib/reminders';
import ReminderList from './ReminderList';

interface Props {
  subs: Subscription[];
  cards: StoredValueCard[];
  webhookConfigured: boolean;
  onSignOut: () => void;
  /** 提醒项就地处理：续订 / 结束订阅，延期 / 结束储值卡 */
  onRenewSub?: (s: Subscription) => void;
  onEndSub?: (s: Subscription) => void;
  onExtendCard?: (c: StoredValueCard) => void;
  onEndCard?: (c: StoredValueCard) => void;
  /** 自设提醒「知道了」 */
  onAcknowledge?: (item: Subscription | StoredValueCard) => void;
}

export default function Header({
  subs,
  cards,
  webhookConfigured,
  onSignOut,
  onRenewSub,
  onEndSub,
  onExtendCard,
  onEndCard,
  onAcknowledge,
}: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  // 判据全部来自 lib/reminders.ts —— 与每日 webhook 摘要同一套口径
  const reminders = collectReminders(subs, cards);
  const { count } = reminders;

  return (
    <header className="flex justify-between items-center mb-6 gap-3 border-b border-[color:var(--surface-3)] pb-5">
      <div className="flex items-center gap-3 shrink-0 min-w-0">
        {/* logo — same credit-card mark as the favicon. Industrial mono = ink-filled, no shadow. */}
        <div className="w-9 h-9 bg-ink-900 flex items-center justify-center shrink-0">
          <CreditCard className="w-5 h-5 text-white" aria-hidden />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-ink-900 truncate leading-tight tracking-tight">{t('app.title')}</h1>
          <p className="text-xs text-ink-500 truncate hidden sm:block">{t('app.subtitle')}</p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <div ref={wrapRef} className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label={t('action.notify')}
            aria-expanded={open}
            className={`w-9 h-9 flex items-center justify-center transition-colors relative ${
              open ? 'bg-surface-1 text-ink-900' : 'hover:bg-surface-1 text-ink-700'
            }`}
          >
            <Bell className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-danger text-white text-[10px] font-semibold flex items-center justify-center">
                {count}
              </span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-surface-0 border border-[color:var(--surface-3)] z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-[color:var(--surface-3)]">
                <p className="text-sm font-semibold text-ink-900">{t('notify.title')}</p>
                <p className="text-xs text-ink-500 mt-0.5">{t('notify.subtitle')}</p>
              </div>

              <div className="max-h-80 overflow-y-auto scrollbar-thin">
                {count === 0 && (
                  <div className="px-4 py-8 text-center">
                    <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-ok" />
                    <p className="text-sm text-ink-500">{t('notify.empty')}</p>
                  </div>
                )}

                {count > 0 && (
                  <div className="px-4 py-3">
                    <ReminderList
                      reminders={reminders}
                      onRenewSub={onRenewSub}
                      onEndSub={onEndSub}
                      onExtendCard={onExtendCard}
                      onEndCard={onEndCard}
                      onAcknowledge={onAcknowledge}
                      onAction={() => setOpen(false)}
                    />
                  </div>
                )}
              </div>

              <div className="px-4 py-3 border-t border-[color:var(--surface-3)] space-y-1.5 bg-surface-1">
                <div className="flex items-start gap-2">
                  <Webhook className="w-3.5 h-3.5 text-ink-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-ink-500 leading-relaxed">
                    {webhookConfigured ? t('notify.webhookOn') : t('notify.webhookOff')}
                  </p>
                </div>
                <p className="text-[11px] text-ink-400 leading-relaxed">
                  {t('notify.rules', { due: DUE_WINDOW_DAYS, card: CARD_WINDOW_DAYS })}
                </p>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={onSignOut}
          aria-label={t('login.signout')}
          title={t('login.signout')}
          className="h-9 w-9 flex items-center justify-center text-ink-500 hover:text-ink-900 hover:bg-surface-1 transition-colors shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
