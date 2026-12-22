import {
  Component, Input, OnInit, ViewChild, ViewContainerRef,
  ChangeDetectionStrategy, ChangeDetectorRef, inject
} from '@angular/core';
import { UIElement } from 'common/models/elements/element';
import { ElementComponent } from 'common/directives/element-component.directive';
import { PrintMode } from 'player/modules/verona/models/verona';
import { CompoundElementComponent } from 'common/directives/compound-element.directive';
import { ComponentRegistry } from 'common/utils/component-registry';

@Component({
  selector: 'aspect-print-element',
  templateUrl: './print-element.component.html',
  styleUrls: ['./print-element.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class PrintElementComponent implements OnInit {
  @Input() printMode!: PrintMode;
  @Input() elementModel!: UIElement;
  @Input() pageIndex!: number;

  @ViewChild('elementComponentContainer',
             { read: ViewContainerRef, static: true }) private elementComponentContainer!: ViewContainerRef;

  printElementComponent!: ElementComponent;
  elementComponents: ElementComponent[] = [];

  private changeDetectorRef = inject(ChangeDetectorRef);

  ngOnInit(): void {
    if (this.elementModel) {
      const componentType = ComponentRegistry.getComponent(this.elementModel.type);
      this.printElementComponent =
        this.elementComponentContainer.createComponent(componentType).instance;
      this.printElementComponent.elementModel = this.elementModel;

      if (this.printMode === 'ON_WITH_IDS') {
        if (this.printElementComponent instanceof CompoundElementComponent) {
          (this.printElementComponent as CompoundElementComponent).childrenAdded
            .subscribe((children: ElementComponent[]) => {
              setTimeout(() => {
                this.elementComponents = [this.printElementComponent, ...children];
                // The children announce themselves after the first draw (#1903).
                this.changeDetectorRef.markForCheck();
              });
              children.forEach(child => {
                child.domElement.setAttribute('data-element-id', child.elementModel.id);
                child.domElement.setAttribute('data-element-alias', child.elementModel.alias);
              });
            });
        } else {
          this.elementComponents = [this.printElementComponent];
        }
      }
    }
  }
}
