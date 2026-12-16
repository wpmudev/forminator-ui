( function( $ ) {
	'use strict';

	if ( 'object' !== typeof window.FUI ) {
		window.FUI = {};
	}

	FUI._submissionViewLayouts = FUI._submissionViewLayouts || {};

	// Integrations load the selected layout bundle before initializing a view.
	FUI.submissionViews = function( element ) {
		const view = $( element )[0];
		if ( ! view || ! view.matches( '.forminator-ui.forminator-submission-views' ) ) {
			return;
		}

		// Existing markup has no template attribute and continues to use Table.
		const layout = view.getAttribute( 'data-view-template' ) || 'table';
		const initialize = FUI._submissionViewLayouts[ layout ];
		if ( 'function' === typeof initialize ) {
			return initialize( view );
		}
	};
}( jQuery ) );
