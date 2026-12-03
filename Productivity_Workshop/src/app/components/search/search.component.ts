import { Component, EventEmitter, Input, Output, OnInit, inject} from '@angular/core';
import { CommonModule} from '@angular/common';
import { FormsModule} from '@angular/forms';
import { ActivatedRoute} from '@angular/router';
import { GlobalProvider} from '../../services/global';
import { 
  IonIcon, 
  IonInput, 
  IonRow, 
  IonCol, 
  IonSegment, 
  IonSegmentButton, 
  IonLabel} from '@ionic/angular/standalone';
import { addIcons} from 'ionicons';
import { 
  searchOutline, 
  statsChartOutline, 
  swapVerticalOutline} from 'ionicons/icons';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    IonIcon, 
    IonInput, 
    IonRow, 
    IonCol, 
    IonSegment, 
    IonSegmentButton, 
    IonLabel]
})
export class SearchComponent implements OnInit {
  @Input() placeholder: string = 'Search...';
  @Input() searchText: string = '';
  
  // Segment Toggle support (e.g., Open/Closed)
  @Input() showSegment: boolean = false;
  @Input() segmentValue: string = 'Open';
  @Input() segmentOptions: { label: string, value: string }[] = [
    { label: 'Open', value: 'Open' },
    { label: 'Closed', value: 'Closed' }
  ];

  // Action Icons
  @Input() showSort: boolean = true;
  @Input() showStats: boolean = false;
  
  @Output() searchTextChange = new EventEmitter<string>();
  @Output() segmentChange = new EventEmitter<string>();
  @Output() segmentValueChange = new EventEmitter<string>();
  @Output() sortClick = new EventEmitter<MouseEvent>();
  @Output() statsClick = new EventEmitter<MouseEvent>();
  @Output() ionFocus = new EventEmitter<void>();
  @Output() ionBlur = new EventEmitter<void>();
  @Output() onClear = new EventEmitter<void>();
  
  private route = inject(ActivatedRoute);
  public global = inject(GlobalProvider);

  constructor() {
    addIcons({ 
      searchOutline, 
      statsChartOutline, 
      swapVerticalOutline 
    });
  }

  ngOnInit() {
    // Listen for category changes to auto-clear search
    this.route.queryParams.subscribe(params => {
      const currentStatusType = params['statusType'] || null;
      
      // If we are entering a different category, reset search
      if (currentStatusType && currentStatusType !== this.global.FromCommonJcList) {
        this.searchText = '';
        this.searchTextChange.emit('');
        this.global.CommonJcSearchText = '';
      }
      
      // Update the global tracker for current category
      this.global.FromCommonJcList = currentStatusType;
    });
  }

  onInputChange() {
    this.searchTextChange.emit(this.searchText);
  }

  onSegmentChange(event: any) {
    this.segmentValue = event.detail.value;
    this.segmentChange.emit(this.segmentValue);
    this.segmentValueChange.emit(this.segmentValue);
  }

  onSortClick(event: MouseEvent) {
    this.sortClick.emit(event);
  }

  onStatsClick(event: MouseEvent) {
    this.statsClick.emit(event);
  }

  onFocus() {
    this.ionFocus.emit();
  }

  onBlur() {
    this.ionBlur.emit();
  }

  onClearClick() {
    this.searchText = '';
    this.searchTextChange.emit(this.searchText);
    this.onClear.emit();
  }
}
