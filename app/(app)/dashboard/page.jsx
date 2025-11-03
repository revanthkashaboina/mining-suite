
import React from 'react';

function MyIframeComponent() {
  return (
    <div>
      {/* <h1>My Page with an Embedded Iframe</h1> */}
     <iframe
  src="https://mining-suite-db01.vercel.app/"
  style={{
    width: '100%',
    height: '600px',
    border: 'none',
  }}
  allowFullScreen
  title="Embedded Content"
/>

    </div>
  );
}

export default MyIframeComponent;