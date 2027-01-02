import { useState, useEffect, useRef } from "react"
import ImageData from "@data/bgImgs.js" // currently limits to 18 possible images.

import { useThemeStore } from "@store/useThemeStore"
import "./backdrop.scss"
import PropTypes from "prop-types"

const allImages = ImageData
const DEFAULT_INTERVAL = 10000
const FADE_DURATION = 2000

function BackdropPictures({ initialImageId = 0, initialDelay = 0, interval = DEFAULT_INTERVAL }) {
  const [currentImage, setCurrentImage] = useState(null)
  const [nextImage, setNextImage] = useState(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const usedIds = useRef(new Set())
  const intervalRef = useRef(null)
  const isModal = false

  useEffect(() => {
    const firstImage = initialImageId
      ? allImages.find((i) => i.id === initialImageId) || allImages[0]
      : allImages[Math.floor(Math.random() * allImages.length)]
    usedIds.current.add(firstImage.id)
    setCurrentImage(firstImage)
  }, [initialImageId])

  useEffect(() => {
    if (!currentImage || isModal) return

    const getNextImage = () => {
      let available = allImages.filter((img) => !usedIds.current.has(img.id))
      if (available.length === 0) {
        usedIds.current.clear()
        if (currentImage) {
          usedIds.current.add(currentImage.id)
        }
        available = allImages.filter((img) => !usedIds.current.has(img.id))
      }
      const next = available[Math.floor(Math.random() * available.length)]
      usedIds.current.add(next.id)
      return next
    }

    const startInterval = () => {
      setIsInitializing(false)
      intervalRef.current = setInterval(() => {
        const next = getNextImage()
        setNextImage(next)

        setTimeout(() => {
          setCurrentImage(next)
          setNextImage(null)
        }, FADE_DURATION)
      }, interval)
    }

    const timer = setTimeout(startInterval, initialDelay)

    return () => {
      clearTimeout(timer)
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [currentImage, initialDelay, interval, isModal])

  useEffect(() => {
    if (nextImage) {
      let img = new Image()
      img.src = nextImage.url
      img.onload = () => {
        img = null
      }
      img.onerror = () => {
        img = null
      }
      return () => {
        if (img) img.src = ""
        img = null
      }
    }
  }, [nextImage])

  return (
    <div className='backdrop'>
      <div className='vignette' />
      <div className='image-container'>
        {currentImage && (
          <img
            key={currentImage.id}
            src={currentImage.url}
            alt={currentImage.alt || "Backdrop"}
            className={`backdrop-image current ${nextImage ? "fade-out" : ""} ${isInitializing ? "no-fade" : ""}`}
          />
        )}
        {nextImage && (
          <img
            key={nextImage.id}
            src={nextImage.url}
            alt={nextImage.alt || "Next backdrop"}
            className='backdrop-image next fade-in'
          />
        )}
      </div>
    </div>
  )
}

BackdropPictures.propTypes = {
  initialImageId: PropTypes.string,
  initialDelay: PropTypes.number,
  interval: PropTypes.number,
}

// Light and dark are plain, so there the pictures are not even loaded.
export default function Backdrop(props) {
  const theme = useThemeStore((s) => s.theme)
  return theme === "full-colour" ? <BackdropPictures {...props} /> : null
}
