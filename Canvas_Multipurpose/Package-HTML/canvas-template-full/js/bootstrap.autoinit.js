const fired = {
	load: document.readyState === 'complete'
};

const missed = [];

const restorers = fired.load ? [ document, window ].map( function( target ) {
	const own = Object.getOwnPropertyDescriptor( target, 'addEventListener' );
	const original = target.addEventListener;

	target.addEventListener = function( type, listener, options ) {
		if( fired[type] && typeof listener === 'function' ) {
			missed.push({ target: this, type: type, listener: listener });
		}
		return original.call( this, type, listener, options );
	};

	return function() {
		if( own ) {
			Object.defineProperty( target, 'addEventListener', own );
		} else {
			delete target.addEventListener;
		}
	};
}) : [];

export function replayMissedInit() {
	restorers.splice( 0 ).forEach( function( restore ) {
		restore();
	});

	const entries = missed.splice( 0 );

	entries.forEach( function( entry ) {
		try {
			entry.listener.call( entry.target, new Event( entry.type ) );
		} catch( error ) {
			reportError( error );
		}
	});
}
