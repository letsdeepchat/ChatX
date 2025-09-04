"use client";
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';

interface AppSettingsModalProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: React.ReactNode
}

export function AppSettingsModal({ children, ...props }: AppSettingsModalProps) {
  const [fontSize, setFontSize] = useState(() => {
    if (typeof window === 'undefined') return 14;
    const val = getComputedStyle(document.documentElement).getPropertyValue('--font-size-base');
    return parseInt(val) || 14;
  });
  
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);

  const handleFontSizeChange = (value: number[]) => {
    setFontSize(value[0]);
    document.documentElement.style.setProperty('--font-size-base', `${value[0]}px`);
  }
  
  return (
    <Dialog {...props}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>App Settings</DialogTitle>
          <DialogDescription>
            Customize your app experience.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
            <div className='space-y-2'>
                <Label>Font Size</Label>
                <div className='flex items-center gap-4'>
                    <Slider
                        defaultValue={[fontSize]}
                        max={20}
                        min={12}
                        step={1}
                        onValueChange={handleFontSizeChange}
                    />
                    <span className='text-sm text-muted-foreground w-8 text-right'>{fontSize}px</span>
                </div>
            </div>
            <Separator />
            <div className='space-y-2'>
                <Label>Privacy</Label>
                 <div className="flex items-center justify-between">
                    <p className='text-sm text-muted-foreground'>Show Online Status</p>
                    <Switch checked={showOnlineStatus} onCheckedChange={setShowOnlineStatus} />
                </div>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
