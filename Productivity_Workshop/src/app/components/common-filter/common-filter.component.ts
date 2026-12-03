import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonIcon, 
  IonGrid, 
  IonRow, 
  IonCol, 
  IonButton, 
  IonLabel, 
  IonItem, 
  IonCheckbox, 
  IonRadioGroup, 
  IonRadio, 
  IonInput,
  IonList
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  close, 
  closeCircle, 
  filter,
  pauseCircle,
  cafe,
  restaurant,
  construct,
  people,
  alertCircle,
  car,
  briefcase,
  time,
  medical,
  build
} from 'ionicons/icons';
import { IonRangeCalendarComponent, CalendarComponentOptions } from '@googlproxer/ion-range-calendar';

export interface FilterItem {
  id?: string | number;
  name: string;
  isSelected?: boolean;
  ColorName?: string;
  iconPath?: string;
  iconName?: string;
  [key: string]: any;
}

export interface FilterSection {
  title?: string;
  type: 'checkbox' | 'radio';
  items: FilterItem[];
  selectedId?: string | number; // For radio type
}

@Component({
  selector: 'app-common-filter',
  templateUrl: './common-filter.component.html',
  styleUrls: ['./common-filter.component.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    IonIcon, 
    IonGrid, 
    IonRow, 
    IonCol, 
    IonButton, 
    IonLabel, 
    IonItem, 
    IonCheckbox, 
    IonRadioGroup, 
    IonRadio,
    IonInput,
    IonList,
    IonRangeCalendarComponent
  ]
})
export class CommonFilterComponent implements OnChanges {
  @Input() isOpen: boolean = false;
  @Input() title: string = 'Select Duration';
  @Input() sections: FilterSection[] = [];
  @Input() filterList: any[] = [];
  @Input() selectedFilterId: any = null;
  @Input() applyLabel: string = 'APPLY';
  @Input() showReset: boolean = true;
  
  // Date range support
  @Input() showDateRange: boolean = false;
  @Input() dateFrom: string | null = null;
  @Input() dateTo: string | null = null;

  @Output() dateFromChange = new EventEmitter<string | null>();
  @Output() dateToChange = new EventEmitter<string | null>();

  @Output() close = new EventEmitter<void>();
  @Output() apply = new EventEmitter<{sections: FilterSection[], dateFrom: string | null, dateTo: string | null}>();
  @Output() reset = new EventEmitter<void>();
  @Output() filterChange = new EventEmitter<any>();

  // Custom "Other" reason support
  @Input() showOtherInput: boolean = false;
  @Input() otherPlaceholder: string = 'Enter other reason...';
  @Input() otherValue: string = '';
  @Output() otherValueChange = new EventEmitter<string>();

  // ion-range-calendar related
  dateRange: { from: any; to: any } = { from: null, to: null };
  type: 'string' = 'string';
  optionsRange: CalendarComponentOptions = {
    pickMode: 'range',
    color: 'danger',
    from: new Date().setDate(new Date().getDate() - 365), // Allow up to 1 year back
    to: new Date()
  };

  constructor() {
    addIcons({ 
      'close': close, 
      'close-circle': closeCircle, 
      'filter': filter,
      'pause-circle': pauseCircle,
      'cafe': cafe,
      'restaurant': restaurant,
      'construct': construct,
      'people': people,
      'alert-circle': alertCircle,
      'car': car,
      'briefcase': briefcase,
      'time': time,
      'medical': medical,
      'build': build
    });
  }

  ngOnChanges() {
    if (this.dateFrom && this.dateTo) {
      this.dateRange = {
        from: this.dateFrom,
        to: this.dateTo
      };
    } else {
      this.dateRange = {
        from: null,
        to: null
      };
    }
  }

  DateRangeChange(event: any) {
    if (event && event.from && event.to) {
      // Handle the payload from @googlproxer/ion-range-calendar
      this.dateFrom = event.from.string || (event.from.format ? event.from.format('yyyy-MM-dd') : event.from);
      this.dateTo = event.to.string || (event.to.format ? event.to.format('yyyy-MM-dd') : event.to);
      
      this.dateFromChange.emit(this.dateFrom);
      this.dateToChange.emit(this.dateTo);
    }
  }

  CalenderStartClick(event: any) {
    // Placeholder for any specific logic when a date is clicked
  }

  onClose() {
    this.close.emit();
  }

  onReset() {
    this.reset.emit();
  }

  onApply() {
    this.apply.emit({
      sections: this.sections,
      dateFrom: this.dateFrom,
      dateTo: this.dateTo
    });
  }

  getSelectedCount(items: FilterItem[]) {
    const count = items.filter(item => item.isSelected).length;
    return count > 0 ? `(${count})` : '';
  }

  isDateRangeSelected(): boolean {
    // Check multi-section radio groups
    const sectionSelected = this.sections && this.sections.some(s => s.type === 'radio' && s.selectedId == 6);
    if (sectionSelected) return true;

    // Check single list radio group
    if (this.filterList && this.filterList.length > 0 && this.selectedFilterId == 6) return true;

    return false;
  }
}
