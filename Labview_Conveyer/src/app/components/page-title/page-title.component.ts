import { Component, Input, Output, EventEmitter} from '@angular/core';
import { CommonModule} from '@angular/common';
import { IonBadge, IonIcon} from '@ionic/angular/standalone';
import { addIcons} from 'ionicons';
import { closeCircle} from 'ionicons/icons';

@Component({
  selector: 'app-page-title',
  templateUrl: './page-title.component.html', // The HTML template content is in this file.
  styleUrls: ['./page-title.component.scss'],
  standalone: true,
  imports: [CommonModule, IonBadge, IonIcon]
})
export class PageTitleComponent {
  @Input() title: string = '';
  @Input() count: string | number | undefined;
  @Input() filterLabel: string = '';
  @Input() showFilter: boolean = true;
  @Input() activeFilters: string = "";
  @Input() isFilterLabelClickable: boolean = true;
  
  @Output() filterClick = new EventEmitter<void>();
  @Output() clearFilter = new EventEmitter<void>();

  constructor() {
    addIcons({ closeCircle });
  }

  onFilterClick() {
    this.filterClick.emit();
  }

  onClearFilter(event: any) {
    event.stopPropagation();
    this.clearFilter.emit();
  }
}
