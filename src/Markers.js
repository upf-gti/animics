
class MarkerManager {
    constructor(timeline, timeOffset = 0){
        this.markers = [];
        this.timeline = null;
        this.timeOffset = 0; // markers store global time. When positioned, globalTime+timeOffset allows for different timeline to have different starting time offsets (local vs global)
        this.onMarkerClick = null;
        
        //TODO make click through. On right click event decide whether to click through or only add marker?
        this.htmlMarkersGroup = document.createElement("div");
        this.htmlMarkersGroup.style.background = "transparent";
        this.htmlMarkersGroup.style.width = "100%";
        this.htmlMarkersGroup.style.position = "absolute";
        this.htmlMarkersGroup.style.padding = 0;
        this.htmlMarkersGroup.style.margin = 0;
        this.htmlMarkersGroup.style.pointerEvents = "none";

        this.htmlVlinesGroup = document.createElement("div");
        this.htmlVlinesGroup.style.background = "transparent";
        this.htmlVlinesGroup.style.width = "100%";
        this.htmlVlinesGroup.style.height = "100%";
        this.htmlVlinesGroup.style.position = "absolute";
        this.htmlVlinesGroup.style.padding = 0;
        this.htmlVlinesGroup.style.margin = 0;
        this.htmlVlinesGroup.style.pointerEvents = "none";

        this.setTimeline(timeline, timeOffset);
    }

    resize(){
        this.htmlMarkersGroup.style.height = this.timeline.topMargin.toString() + "px";
    }

    onContextMenu(e){
        e.preventDefault();

        if(e.button == 2){
            e.stopPropagation();
            this.addMarker(this.timeline.xToTime(e.offsetX));
        }

    }

    addMarker(globalTime, color=0x8064F5){
        let marker = document.createElement("div");
        marker.classList.add("timelineMarker");
        marker.data = {};
        marker.data.globalTime = globalTime;

        // marker.style.position = "absolute";
        // marker.style.width = "0.5em";
        // marker.style.height = markerHeight.toString() + "px";
        marker.style.height = "100%";
        // marker.style.left = this.timeline.timeToX(time).toString() + "px";
        // marker.style.top = "0px";
        // marker.style.pointerEvents = "auto";
        // marker.style.transform = "translate(-50%, 0%)";
        // marker.style.clipPath = "polygon(0 0, 100% 0, 100% 50%, 50% 100%, 0 50%)";
        
        let i = 0;
        for( ; i < this.markers.length; ++i){
            if ( this.markers[i].data.globalTime > marker.data.globalTime){
                break;
            }
        }
        this.markers.splice(i, 0, marker);
        
        this.htmlMarkersGroup.append(marker);

        const tooltip = document.createElement("div");
        tooltip.className = "timelineMarkerTooltip";
        tooltip.textContent = marker.data.globalTime.toFixed(3);
        marker.data.tooltip = tooltip;
        document.body.appendChild(tooltip);

        const vline = document.createElement("div");
        vline.style.width = "0.1em";
        vline.style.height = "100%";
        vline.style.position = "absolute";
        vline.style.top = "0px";
        vline.style.pointerEvents = "none";
        vline.style.transform = "translateX(-50%)";
        vline.style.transformOrigin = "0 0";
        vline.style.transition = "scale .2s ease";
        marker.data.vline = vline;
        this.htmlVlinesGroup.appendChild(vline);

        this.setMarkerColor(marker, color);

        marker.addEventListener("mousedown", (e)=>{
            e.stopPropagation();
            e.preventDefault();

            if ( this.onMarkerClick ){
                this.onMarkerClick(e, marker, marker.data.globalTime + this.timeOffset);
            }           
        });

        marker.addEventListener("mouseenter", () => {
            tooltip.classList.add("timelineMarkerTooltipVisible");
            vline.style.scale= "1.5";
            const rect = marker.getBoundingClientRect();
            marker.data.tooltip.style.top = rect.top.toFixed() + "px";
            marker.data.tooltip.style.left = ((rect.right-rect.left)*0.5 + rect.left).toFixed() + "px";
        });
        
        marker.addEventListener("mouseleave", () => {
            tooltip.classList.remove("timelineMarkerTooltipVisible");
            vline.style.scale= "1";
        });

        marker.addEventListener("mousedown", (e)=>{
            if ( this.onMarkerClick ){
                this.onMarkerClick(e, marker, marker.data.globalTime + this.timeOffset);
            }
        })

        marker.addEventListener("mouseup", (e)=>{
            if ( this.onMarkerClick ){
                this.onMarkerClick(e, marker, marker.data.globalTime + this.timeOffset);
            }
        })

        this.updateMarker( marker );

        return marker;
    }

    setMarkerColor(marker, color=0x8064F5, lightOffset=0x50, darkOffset=0x30){
        // marker.style.background= "linear-gradient(145deg, #B9A5FF 0%, #8064F5 45%, #6043D6 100%)";
        
        let red = (color & 0xff0000) >> 16;
        let green = (color & 0x00ff00) >> 8;
        let blue = (color & 0x0000ff) >> 0;

        const lightRed = Math.min(255, red + lightOffset);
        const lightGreen = Math.min(255, green + lightOffset);
        const lightBlue = Math.min(255, blue + lightOffset);

        const darkRed = Math.min(255, red - darkOffset);
        const darkGreen = Math.min(255, green - darkOffset);
        const darkBlue = Math.min(255, blue - darkOffset);

        marker.style.background= "linear-gradient(145deg, " +
            `rgba(${lightRed},${lightGreen},${lightBlue})` + " 0%, " +
            `rgba(${red},${green},${blue})` + " 45%, " +
            `rgba(${darkRed},${darkGreen},${darkBlue})` + " 100%)";
        // marker.style.background= "linear-gradient(145deg, " + `#${lightColor.toString(16)}` + " 0%, " + `#${color.toString(16)}` + " 45%, " + `#${darkColor.toString(16)}` + " 100%)";
        marker.classList.add("marker");
        
        if (marker.data.vline){
            marker.data.vline.style.background = `rgba(${red},${green},${blue})`;
        }
    }

    updateMarker(marker){
        let pixel = Math.floor(this.timeline.timeToX(marker.data.globalTime + this.timeOffset));
        marker.style.left = pixel.toString() + "px";
        marker.data.vline.style.left = marker.style.left;
    }

    updateMarkers(){
        for( let i = 0; i < this.markers.length; ++i){
            this.updateMarker( this.markers[i] );
        }
    }

    removeMarker(marker){
        for( let i = 0; i < this.markers.length; ++i){
            if ( this.markers[i] == marker ){
                this.markers.splice(i, 1);
                marker.data.tooltip.remove();
                marker.data.vline.remove();
                marker.remove();
                return true;
            }
        }
        return false;
    }

    setTimeline( timeline, timeOffset = 0){
        // reasignar groups

        this.htmlMarkersGroup.remove();
        this.htmlVlinesGroup.remove();
        this.timeline = null;
        if (timeline){
            this.timeline = timeline;
            this.timeOffset = timeOffset;
            
            timeline.canvas.parentElement.prepend(this.htmlMarkersGroup);
            timeline.canvas.parentElement.prepend(this.htmlVlinesGroup);
            timeline.canvas.parentElement.style.position = "relative"; // needed so clickable backgorund is absolute and its size is the same as 


            const markerHeightFactor = 0.25;
            this.htmlMarkersGroup.style.height = (timeline.topMargin * markerHeightFactor).toString() + "px";
            this.htmlMarkersGroup.style.top = (timeline.topMargin * (1-markerHeightFactor)).toString() + "px";
            this.htmlVlinesGroup.style.top = (timeline.topMargin * (1-markerHeightFactor)).toString() + "px";
            
            // update text for timings taking into account new offset
            for( let i = 0; i < this.markers.length; ++i){
                const m = this.markers[i];
                m.data.tooltip.textContent = (m.data.globalTime + this.timeOffset).toFixed(3); 
            }

            this.updateMarkers();
        }
    }
}

export{ MarkerManager };