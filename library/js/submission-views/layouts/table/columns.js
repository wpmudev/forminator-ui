( function() {
	'use strict';

	if ( 'object' !== typeof window.FUI ) {
		window.FUI = {};
	}

	FUI._submissionViewsTable = FUI._submissionViewsTable || {};
	FUI._submissionViewsTable.columns = function( context ) {
		function reconnectColumnOptions() {
			const options = context.view.querySelector( '[data-columns]' );
			if ( active && ! context.view.contains( active.options ) ) {
				closeDropdown();
			}
			context.columnOptions = options;
			context.originalColumnDisabled.forEach( function( disabled, input ) {
				if ( ! options || ! options.contains( input ) ) {
					input.disabled = disabled;
					context.originalColumnDisabled.delete( input );
				}
			});
		}

		let active = null;

		function closeDropdown( restoreFocus = false ) {
			if ( ! active ) {
				return;
			}
			const { button, options, style, popover } = active;
			active = null;
			if ( 'function' === typeof options.hidePopover ) {
				options.hidePopover();
				if ( null === popover ) {
					options.removeAttribute( 'popover' );
				} else {
					options.setAttribute( 'popover', popover );
				}
			}
			options.hidden = true;
			delete options.dataset.placement;
			if ( null === style ) {
				options.removeAttribute( 'style' );
			} else {
				options.setAttribute( 'style', style );
			}
			button.setAttribute( 'aria-expanded', 'false' );
			if ( restoreFocus ) {
				button.focus();
			}
		}

		function positionDropdown() {
			if ( ! active ) {
				return;
			}
			const { button, options } = active;
			const anchor = button.getBoundingClientRect();
			const gap = Math.max( 0, context.readWidth( 'columns-offset', 8 ) );
			const gutter = Math.max( 0, context.readWidth( 'columns-viewport-gutter', 16 ) );
			const below = window.innerHeight - anchor.bottom - gap - gutter;
			const above = anchor.top - gap - gutter;
			const placeAbove = 200 > below && above > below;
			options.dataset.placement = placeAbove ? 'top' : 'bottom';
			options.style.maxHeight = Math.max( 0, Math.min( context.readWidth( 'columns-max-height', 360 ), placeAbove ? above : below ) ) + 'px';

			// Include padding and borders when fitting the menu between viewport edges.
			options.style.boxSizing = 'border-box';
			options.style.setProperty( '--forminator-submission-views-dropdown-available-width', Math.max( 0, document.documentElement.clientWidth - 2 * gutter ) + 'px' );
			options.style.transform = '';
			const bounds = options.getBoundingClientRect();
			if ( 'function' === typeof options.showPopover && options.matches( ':popover-open' ) ) {
				const rtl = 'rtl' === window.getComputedStyle( button ).direction;
				const left = rtl ? anchor.left : anchor.right - bounds.width;
				options.style.left = Math.max( gutter, Math.min( left, document.documentElement.clientWidth - gutter - bounds.width ) ) + 'px';
				options.style.top = ( placeAbove ? anchor.top - gap - bounds.height : anchor.bottom + gap ) + 'px';
				return;
			}
			const offset = Math.max( gutter - bounds.left, Math.min( 0, document.documentElement.clientWidth - gutter - bounds.right ) );
			options.style.transform = 'translateX(' + offset + 'px)';
		}

		function toggleDropdown( event, button ) {
			const options = button.hasAttribute( 'data-columns-toggle' ) ? context.columnOptions : context.view.querySelector( '[data-export-options]' );
			const closing = active && active.button === button;
			closeDropdown();
			if ( closing || ! options ) {
				return;
			}
			active = { button, options, style: options.getAttribute( 'style' ), popover: options.getAttribute( 'popover' ) };
			options.hidden = false;
			if ( 'function' === typeof options.showPopover ) {
				options.setAttribute( 'popover', 'manual' );
				options.showPopover();
			}
			button.setAttribute( 'aria-expanded', 'true' );
			positionDropdown();
			const first = options.querySelector( 'input:enabled, button:enabled' );
			if ( first ) {
				first.focus({ preventScroll: true });
			}
		}

		function handleDropdownClick( event, options ) {
			if ( active && active.options === options && event.target.closest( 'button, input, a' ) ) {
				closeDropdown( true );
			}
		}

		function dismissDropdown( event ) {
			if ( active && ! active.options.contains( event.target ) && ! active.button.contains( event.target ) ) {
				closeDropdown();
			}
		}

		function handleDropdownKeydown( event ) {
			if ( active && 'Escape' === event.key ) {
				event.preventDefault();
				closeDropdown( true );
			}
		}

		function setColumnVisible( index, visible ) {
			Array.from( context.table.rows ).forEach( function( row ) {
				if ( row.cells[index]) {
					row.cells[index].hidden = ! visible;
				}
			});
		}

		function updateColumnOptions() {
			const dataColumns = context.headers.filter( context.isDataColumn );
			let visibleColumns = dataColumns.filter( context.isVisibleColumn );
			if ( ! visibleColumns.length && dataColumns.length ) {
				context.setColumnVisible( context.headers.indexOf( dataColumns[0]), true );
				visibleColumns = [ dataColumns[0] ];
			}
			if ( ! context.columnOptions ) {
				return;
			}
			context.columnOptions.querySelectorAll( '[data-column]' ).forEach( function( input ) {
				const header = context.headers[Number( input.dataset.column )];
				if ( ! header || ! context.isDataColumn( header ) ) {
					return;
				}
				if ( ! context.originalColumnDisabled.has( input ) ) {
					context.originalColumnDisabled.set( input, context.loadingControls.has( input ) ? context.loadingControls.get( input ) : input.disabled );
				}
				input.checked = ! header.hidden;
				context.setControlDisabled( input, context.originalColumnDisabled.get( input ) || input.checked && 1 === visibleColumns.length );
			});
		}

		function changeColumnVisibility( event, input ) {
			const index = Number( input.dataset.column );
			if ( ! Number.isInteger( index ) || ! context.headers[index] || ! context.isDataColumn( context.headers[index]) ) {
				return;
			}
			const visibleColumns = context.headers.filter( context.isDataColumn ).filter( context.isVisibleColumn );
			if ( ! input.checked && ! context.headers[index].hidden && 1 === visibleColumns.length ) {
				context.updateColumnOptions();
				return;
			}
			context.setColumnVisible( index, input.checked );
			context.updateColumnOptions();
			context.applyColumnWidths();
			context.emit( 'columns', {
				index,
				visible: input.checked
			});
		}

		// Export data is explicit and independent of the table's displayed values.

		Object.assign( context, {
			reconnectColumnOptions,
			closeDropdown,
			positionDropdown,
			toggleDropdown,
			handleDropdownClick,
			dismissDropdown,
			handleDropdownKeydown,
			setColumnVisible,
			updateColumnOptions,
			changeColumnVisibility
		});
	};
}() );
